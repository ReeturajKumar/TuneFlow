import mongoose from "mongoose";
import { Song } from "./../models/songsModel.js";
import { escapeRegex } from "../lib/regex.js";

// getting all songs
export const getAllSongs = async (req, res, next) => {
  try {
    const songs = await Song.find().sort({ createdAt: -1 });
    res.status(200).json(songs);
  } catch (error) {
    next(error);
  }
};

// getting featured songs
export const getFeaturedSongs = async (req, res, next) => {
  try {
    // 8 = two full rows of 4 on the Home grid
    const songs = await Song.aggregate([{ $sample: { size: 8 }},
    {
      $project: {
        _id: 1,
        title: 1,
        artist: 1,
        duration: 1,
        imageUrl: 1,
        audioUrl: 1,
      },
    }
     ]);
    res.status(200).json(songs);
  } catch (error) {
    next(error);
  }
};

// getting made for you songs
// 18 = up to three pages of 6 for the Home grid arrows
export const getMadeForYouSongs = async (req, res, next) => {
  try {
    const songs = await Song.aggregate([{ $sample: { size: 18 }},
    {
      $project: {
        _id: 1,
        title: 1,
        artist: 1,
        duration: 1,
        imageUrl: 1,
        audioUrl: 1,
      },
    }
     ]);
    res.status(200).json(songs);
  } catch (error) {
    next(error);
  }
};

// getting trending songs
// 18 = up to three pages of 6 for the Home grid arrows
export const getTrendingSongs = async (req, res, next) => {
  try {
    const songs = await Song.aggregate([{ $sample: { size: 18 }},
    {
      $project: {
        _id: 1,
        title: 1,
        artist: 1,
        duration: 1,
        imageUrl: 1,
        audioUrl: 1,
      },
    }
     ]);
    res.status(200).json(songs);
  } catch (error) {
    next(error);
  }
};

// searching songs by title, artist or genre
export const searchSongs = async (req, res, next) => {
  try {
    const q = String(req.query.q || "").trim().slice(0, 100);
    if (!q) return res.status(200).json([]);

    // escape user input so it is matched literally
    const pattern = new RegExp(escapeRegex(q), "i");
    const songs = await Song.find({ $or: [{ title: pattern }, { artist: pattern }, { genre: pattern }] })
      .sort({ createdAt: -1 })
      .limit(30);
    res.status(200).json(songs);
  } catch (error) {
    next(error);
  }
};

// genres in use, most common first, for the navbar chips
export const getGenres = async (req, res, next) => {
  try {
    const rows = await Song.aggregate([
      { $match: { genre: { $nin: [null, ""] } } },
      { $group: { _id: "$genre", count: { $sum: 1 } } },
      { $sort: { count: -1, _id: 1 } },
      { $limit: 20 },
    ]);
    res.status(200).json(rows.map((r) => r._id));
  } catch (error) {
    next(error);
  }
};

// POST /api/v1/songs/:id/play  - count one listen
export const recordPlay = async (req, res, next) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) return res.status(404).json({ message: "Song not found" });
    const song = await Song.findByIdAndUpdate(req.params.id, { $inc: { plays: 1 } }, { new: true }).select("plays");
    if (!song) return res.status(404).json({ message: "Song not found" });
    res.status(200).json({ plays: song.plays });
  } catch (error) {
    next(error);
  }
};
