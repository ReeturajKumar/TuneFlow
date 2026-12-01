import { Router } from "express";
import { getAllSongs, getFeaturedSongs, getMadeForYouSongs, getTrendingSongs, searchSongs, getGenres, recordPlay } from "../controller/songController.js";
import { protectRoute, requireAdmin } from './../middelware/authMiddelware.js';

const router = Router();

router.get("/",protectRoute, requireAdmin, getAllSongs);
router.get("/featured", getFeaturedSongs);
router.get("/made-for-you", getMadeForYouSongs);
router.get("/trending", getTrendingSongs);
router.get("/search", searchSongs);
router.get("/genres", getGenres);
router.post("/:id/play", recordPlay);

export default router