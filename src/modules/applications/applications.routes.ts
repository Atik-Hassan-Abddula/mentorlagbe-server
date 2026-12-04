
import { Router } from "express";
import { validateBody } from "../../middlewares/validate.js";
import { verifyStudent } from "../../middlewares/verifyStudent.js";
import { verifyToken } from "../../middlewares/verifyToken.js";
import { verifyTutor } from "../../middlewares/verifyTutor.js";
import { asyncHandler } from "../../utils/asyncHandler.js";

import {
  createApplication,
  createApplicationSchema,
  deleteApplication,
  listApplications,
  submitApplicationReview,
  submitReviewSchema,
  updateApplicationStatus,
  updateApplicationStatusSchema,
} from "./applications.controller.js";

const router = Router();

// Student: Apply for a tuition.
router.post(
  "/",
  verifyToken,
  verifyStudent,
  validateBody(createApplicationSchema),
  asyncHandler(createApplication),
);

// Student, Tutor, Admin: View applications based on their role.
router.get(
  "/",
  verifyToken,
  asyncHandler(listApplications),
);

// Student: Submit a review for an accepted application.
router.post(
  "/:id/review",
  verifyToken,
  verifyStudent,
  validateBody(submitReviewSchema),
  asyncHandler(submitApplicationReview),
);

// Student: Delete own pending application.
router.delete(
  "/:id",
  verifyToken,
  verifyStudent,
  asyncHandler(deleteApplication),
);

// Tutor: Accept or reject an application.
router.patch(
  "/:id/status",
  verifyToken,
  verifyTutor,
  validateBody(updateApplicationStatusSchema),
  asyncHandler(updateApplicationStatus),
);

export default router;
