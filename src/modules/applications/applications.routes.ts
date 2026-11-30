import { Router } from "express";
import { validateBody } from "../../middlewares/validate.js";
import { verifyToken } from "../../middlewares/verifyToken.js";
import { verifyTutor } from "../../middlewares/verifyTutor.js";
import { asyncHandler } from "../../utils/asyncHandler.js";
import {
  createApplication,
  createApplicationSchema,
  listApplications,
  updateApplicationStatus,
} from "./applications.controller.js";

const router = Router();

router.post("/", verifyToken, verifyTutor, validateBody(createApplicationSchema), asyncHandler(createApplication));
router.get("/", verifyToken, asyncHandler(listApplications));
router.patch("/:id/status", verifyToken, asyncHandler(updateApplicationStatus));

export default router;
