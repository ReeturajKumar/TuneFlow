import mongoose from "mongoose";
import { Singer } from "../models/singerModel.js";
import { Song } from "../models/songsModel.js";
import { Album } from "../models/albumModel.js";
import { deleteFromS3, uploadToS3 } from "../lib/s3.js";
import { artistEntryPattern } from "../lib/regex.js";

// Stats are computed from songs/albums on every request, so they are always current:
// a singer's songs are the songs whose artist list names them (lead or featured).
const getSingerStats = async (singer) => {
  const pattern = artistEntryPattern(singer.name);
  const songs = await Song.find({ artist: pattern })
    .select("title artist imageUrl duration plays albumId")
    .sort({ plays: -1, title: 1 })
    .lean();

  const songIds = songs.map((s) => s._id);
  // a playlist counts if it is credited to the singer or contains any of their songs
  const playlistCount = await Album.countDocuments({ $or: [{ artist: pattern }, { songs: { $in: songIds } }] });

  return {
    _id: singer._id,
    name: singer.name,
    imageUrl: singer.imageUrl,
    songCount: songs.length,
    playlistCount,
    totalPlays: songs.reduce((sum, s) => sum + (s.plays ?? 0), 0),
    songs: songs.map((s) => ({ ...s, plays: s.plays ?? 0 })),
    createdAt: singer.createdAt,
  };
};

// POST /api/v1/admin/singers  (multipart: name, imageFile)
export const createSinger = async (req, res, next) => {
  try {
    const name = String(req.body.name ?? "").trim();
    if (!name) return res.status(400).json({ message: "Singer name is required" });
    if (name.length > 80) return res.status(400).json({ message: "Singer name is too long" });
    if (!req.files?.imageFile) return res.status(400).json({ message: "Singer photo is required" });

    // check before uploading so a duplicate doesn't leave an orphan photo in S3
    const exists = await Singer.findOne({ name }).collation({ locale: "en", strength: 2 });
    if (exists) return res.status(409).json({ message: "A singer with this name already exists" });

    const imageUrl = await uploadToS3(req.files.imageFile, "singers");
    const singer = await Singer.create({ name, imageUrl });

    res.status(201).json(await getSingerStats(singer));
  } catch (error) {
    // unique index still guards against two creates racing each other
    if (error.code === 11000) return res.status(409).json({ message: "A singer with this name already exists" });
    console.log("Error in createSinger", error);
    next(error);
  }
};

// PATCH /api/v1/admin/singers/:id  (multipart: name?, imageFile?)
export const updateSinger = async (req, res, next) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) return res.status(404).json({ message: "Singer not found" });
    const singer = await Singer.findById(req.params.id);
    if (!singer) return res.status(404).json({ message: "Singer not found" });

    if (req.body.name !== undefined) {
      const name = String(req.body.name).trim();
      if (!name) return res.status(400).json({ message: "Singer name is required" });
      if (name.length > 80) return res.status(400).json({ message: "Singer name is too long" });
      const taken = await Singer.findOne({ name, _id: { $ne: singer._id } }).collation({ locale: "en", strength: 2 });
      if (taken) return res.status(409).json({ message: "A singer with this name already exists" });
      singer.name = name;
    }

    const oldImageUrl = singer.imageUrl;
    if (req.files?.imageFile) singer.imageUrl = await uploadToS3(req.files.imageFile, "singers");

    await singer.save();
    // only after a successful save; deleteFromS3 ignores non-S3 urls (e.g. placeholder song covers)
    if (singer.imageUrl !== oldImageUrl) await deleteFromS3(oldImageUrl);

    res.status(200).json(await getSingerStats(singer));
  } catch (error) {
    if (error.code === 11000) return res.status(409).json({ message: "A singer with this name already exists" });
    console.log("Error in updateSinger", error);
    next(error);
  }
};

// DELETE /api/v1/admin/singers/:id  (songs are untouched; only the singer profile goes)
export const deleteSinger = async (req, res, next) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) return res.status(404).json({ message: "Singer not found" });
    const singer = await Singer.findByIdAndDelete(req.params.id);
    if (!singer) return res.status(404).json({ message: "Singer not found" });
    await deleteFromS3(singer.imageUrl);
    res.status(200).json({ message: "Singer deleted" });
  } catch (error) {
    console.log("Error in deleteSinger", error);
    next(error);
  }
};

// GET /api/v1/singers  (list, without per-song detail)
// ponytail: 2 queries per singer; fine for hundreds of singers, switch to one aggregation if it grows past that
export const getSingers = async (req, res, next) => {
  try {
    const singers = await Singer.find().sort({ name: 1 }).collation({ locale: "en", strength: 2 }).lean();
    const withStats = await Promise.all(
      singers.map(async (s) => {
        const stats = await getSingerStats(s);
        delete stats.songs;
        return stats;
      })
    );
    res.status(200).json(withStats);
  } catch (error) {
    next(error);
  }
};

// GET /api/v1/singers/:id  (full detail, including plays for each song)
export const getSingerById = async (req, res, next) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) return res.status(404).json({ message: "Singer not found" });
    const singer = await Singer.findById(req.params.id).lean();
    if (!singer) return res.status(404).json({ message: "Singer not found" });
    res.status(200).json(await getSingerStats(singer));
  } catch (error) {
    next(error);
  }
};
