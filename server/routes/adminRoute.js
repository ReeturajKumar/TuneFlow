import { Router } from "express";
import {
  checkAdmin,
  createAlbum,
  createSong,
  deleteAlbum,
  deleteSong,
  updateAlbum,
  updateSong,
} from "../controller/adminController.js";
import { protectRoute, requireAdmin } from "../middelware/authMiddelware.js";
import { createSinger, deleteSinger, updateSinger } from "../controller/singerController.js";

const router = Router();


router.use(protectRoute, requireAdmin);

router.get("/check", checkAdmin);

router.post("/songs", createSong);
router.patch("/songs/:id", updateSong);
router.delete("/songs/:id", deleteSong);
router.post("/albums", createAlbum);
router.patch("/albums/:id", updateAlbum);
router.delete("/albums/:id", deleteAlbum);
router.post("/singers", createSinger);
router.patch("/singers/:id", updateSinger);
router.delete("/singers/:id", deleteSinger);

export default router;
