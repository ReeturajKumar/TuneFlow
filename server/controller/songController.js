import { Song } from "./../models/songsModel.js";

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
    const songs = await Song.aggregate([{ $sample: { size: 6 }},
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
export const getMadeForYouSongs = async (req, res, next) => {
  try {
    const songs = await Song.aggregate([{ $sample: { size: 6 }},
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
export const getTrendingSongs = async (req, res, next) => {
  try {
    const songs = await Song.aggregate([{ $sample: { size: 6 }},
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
    const pattern = new RegExp(q.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"), "i");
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
