import { Router } from "express";
import { getSingerById, getSingers } from "../controller/singerController.js";

const router = Router();

router.get("/", getSingers);
router.get("/:id", getSingerById);

export default router;
