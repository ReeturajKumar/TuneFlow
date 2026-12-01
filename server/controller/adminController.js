import mongoose from "mongoose";
import { Song } from "../models/songsModel.js";
import { Album } from "../models/albumModel.js";
import { uploadToS3, deleteFromS3 } from "../lib/s3.js";

export const createSong = async (req, res, next) => {
	try {
		if (!req.files || !req.files.audioFile || !req.files.imageFile) {
			return res.status(400).json({ message: "Please upload all files" });
		}

		const { title, artist, albumId, duration, genre } = req.body;
		const audioFile = req.files.audioFile;
		const imageFile = req.files.imageFile;

		const [audioUrl, imageUrl] = await Promise.all([
			uploadToS3(audioFile, "songs"),
			uploadToS3(imageFile, "images"),
		]);

		const song = new Song({
			title,
			artist,
			audioUrl,
			imageUrl,
			duration,
			genre: genre?.trim() || undefined,
			albumId: albumId || null,
		});

		await song.save();

		// if song belongs to an album, update the album's songs array
		if (albumId) {
			await Album.findByIdAndUpdate(albumId, {
				$push: { songs: song._id },
			});
		}
		res.status(201).json(song);
	} catch (error) {
		console.log("Error in createSong", error);
		next(error);
	}
};

export const deleteSong = async (req, res, next) => {
	try {
		const { id } = req.params;

		const song = await Song.findById(id);
		if (!song) {
			return res.status(404).json({ message: "Song not found" });
		}

		// a song can be in several playlists
		await Album.updateMany({ songs: song._id }, { $pull: { songs: song._id } });

		await Song.findByIdAndDelete(id);
		await Promise.all([deleteFromS3(song.audioUrl), deleteFromS3(song.imageUrl)]);

		res.status(200).json({ message: "Song deleted successfully" });
	} catch (error) {
		console.log("Error in deleteSong", error);
		next(error);
	}
};

// ids arrive as a JSON array (multipart) or a real array (JSON body); only valid ObjectIds are kept
const parseIds = (value) => {
	let ids = value;
	if (typeof ids === "string") {
		try {
			ids = JSON.parse(ids);
		} catch {
			return null;
		}
	}
	if (!Array.isArray(ids) || !ids.every((id) => mongoose.isValidObjectId(id))) return null;
	return [...new Set(ids.map(String))];
};

// PATCH /admin/songs/:id - any of: title, artist, genre, albumIds (the playlists it is in), imageFile
export const updateSong = async (req, res, next) => {
	try {
		if (!mongoose.isValidObjectId(req.params.id)) return res.status(404).json({ message: "Song not found" });
		const song = await Song.findById(req.params.id);
		if (!song) return res.status(404).json({ message: "Song not found" });

		const { title, artist, genre, albumIds } = req.body;
		if (title !== undefined) {
			if (!String(title).trim()) return res.status(400).json({ message: "Title is required" });
			song.title = String(title).trim();
		}
		if (artist !== undefined) {
			if (!String(artist).trim()) return res.status(400).json({ message: "Artist is required" });
			song.artist = String(artist).trim();
		}
		if (genre !== undefined) song.genre = String(genre).trim() || undefined;

		let playlistIds;
		if (albumIds !== undefined) {
			playlistIds = parseIds(albumIds);
			if (!playlistIds) return res.status(400).json({ message: "Invalid playlist list" });
			if ((await Album.countDocuments({ _id: { $in: playlistIds } })) !== playlistIds.length) {
				return res.status(400).json({ message: "One of the playlists no longer exists" });
			}
			// albumId is the song's "home" playlist: keep it if still selected, else the first one
			if (!playlistIds.includes(String(song.albumId))) song.albumId = playlistIds[0] ?? null;
		}

		const oldImageUrl = song.imageUrl;
		if (req.files?.imageFile) song.imageUrl = await uploadToS3(req.files.imageFile, "images");

		await song.save();

		if (playlistIds) {
			await Promise.all([
				Album.updateMany({ _id: { $in: playlistIds } }, { $addToSet: { songs: song._id } }),
				Album.updateMany({ _id: { $nin: playlistIds }, songs: song._id }, { $pull: { songs: song._id } }),
			]);
		}
		if (song.imageUrl !== oldImageUrl) await deleteFromS3(oldImageUrl);

		res.status(200).json(song);
	} catch (error) {
		console.log("Error in updateSong", error);
		next(error);
	}
};

// POST /admin/songs/playlists { songIds, albumIds } - adds every song to every playlist (keeps existing ones)
export const addSongsToPlaylists = async (req, res, next) => {
	try {
		const songIds = parseIds(req.body.songIds);
		const albumIds = parseIds(req.body.albumIds);
		if (!songIds?.length || !albumIds?.length) {
			return res.status(400).json({ message: "Pick at least one song and one playlist" });
		}
		const [songCount, albumCount] = await Promise.all([
			Song.countDocuments({ _id: { $in: songIds } }),
			Album.countDocuments({ _id: { $in: albumIds } }),
		]);
		if (songCount !== songIds.length || albumCount !== albumIds.length) {
			return res.status(400).json({ message: "Some songs or playlists no longer exist" });
		}

		await Promise.all([
			Album.updateMany({ _id: { $in: albumIds } }, { $addToSet: { songs: { $each: songIds } } }),
			// songs without a home playlist get the first one
			Song.updateMany({ _id: { $in: songIds }, albumId: null }, { albumId: albumIds[0] }),
		]);
		res.status(200).json({ message: "Songs added to playlists" });
	} catch (error) {
		console.log("Error in addSongsToPlaylists", error);
		next(error);
	}
};

export const createAlbum = async (req, res, next) => {
	try {
		if (!req.files || !req.files.imageFile) {
			return res.status(400).json({ message: "Please upload an image" });
		}
		const { title, artist, releaseYear } = req.body;
		const { imageFile } = req.files;

		const imageUrl = await uploadToS3(imageFile, "albums");

		const album = new Album({
			title,
			artist,
			imageUrl,
			releaseYear,
		});

		await album.save();

		res.status(201).json(album);
	} catch (error) {
		console.log("Error in createAlbum", error);
		next(error);
	}
};

// update title / artist / release year, and optionally replace the cover
export const updateAlbum = async (req, res, next) => {
	try {
		const album = await Album.findById(req.params.id);
		if (!album) {
			return res.status(404).json({ message: "Album not found" });
		}

		const { title, artist, releaseYear } = req.body;
		if (title !== undefined) {
			if (!String(title).trim()) return res.status(400).json({ message: "Title is required" });
			album.title = String(title).trim();
		}
		if (artist !== undefined) {
			if (!String(artist).trim()) return res.status(400).json({ message: "Artist is required" });
			album.artist = String(artist).trim();
		}
		if (releaseYear !== undefined) {
			const year = Number(releaseYear);
			const maxYear = new Date().getFullYear() + 1;
			if (!Number.isInteger(year) || year < 1900 || year > maxYear) {
				return res.status(400).json({ message: `Release year must be between 1900 and ${maxYear}` });
			}
			album.releaseYear = year;
		}

		const oldImageUrl = album.imageUrl;
		if (req.files?.imageFile) {
			album.imageUrl = await uploadToS3(req.files.imageFile, "albums");
		}

		await album.save();

		// remove the replaced cover only after the new one is saved
		if (album.imageUrl !== oldImageUrl) await deleteFromS3(oldImageUrl);

		res.status(200).json(album);
	} catch (error) {
		console.log("Error in updateAlbum", error);
		next(error);
	}
};

export const deleteAlbum = async (req, res, next) => {
	try {
		const { id } = req.params;
		const album = await Album.findById(id);
		if (!album) {
			return res.status(404).json({ message: "Album not found" });
		}
		await Album.findByIdAndDelete(id);
		// songs whose home is this album: move them to another playlist they're in, otherwise delete them
		const homeSongs = await Song.find({ albumId: id });
		const songs = [];
		for (const song of homeSongs) {
			const other = await Album.findOne({ songs: song._id }).select("_id");
			if (other) await Song.updateOne({ _id: song._id }, { albumId: other._id });
			else songs.push(song);
		}
		await Song.deleteMany({ _id: { $in: songs.map((s) => s._id) } });
		await Promise.all([
			deleteFromS3(album.imageUrl),
			...songs.flatMap((s) => [deleteFromS3(s.audioUrl), deleteFromS3(s.imageUrl)]),
		]);
		res.status(200).json({ message: "Album deleted successfully" });
	} catch (error) {
		console.log("Error in deleteAlbum", error);
		next(error);
	}
};

export const checkAdmin = async (req, res, next) => {
	res.status(200).json({ admin: true });
};