import { Router } from "express";
import { validateBody } from "../../middlewares/validate.js";
import { verifyStudent } from "../../middlewares/verifyStudent.js";
import { verifyToken } from "../../middlewares/verifyToken.js";
import { asyncHandler } from "../../utils/asyncHandler.js";
import {
  createTuition,
  createTuitionSchema,
  getTuition,
  listTuitions,
  updateTuition,
} from "./tuitions.controller.js";

const router = Router();

router.post("/", verifyToken, verifyStudent, validateBody(createTuitionSchema), asyncHandler(createTuition));
router.get("/", verifyToken, asyncHandler(listTuitions));
router.get("/:id", verifyToken, asyncHandler(getTuition));
router.patch("/:id", verifyToken, verifyStudent, asyncHandler(updateTuition));

export default router;
