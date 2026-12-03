
import { Router } from "express";
import { verifyAdmin } from "../../middlewares/verifyAdmin.js";
import { verifyToken } from "../../middlewares/verifyToken.js";
import { validateBody } from "../../middlewares/validate.js";
import { asyncHandler } from "../../utils/asyncHandler.js";
import {
  getMe,
  listUsers,
  updateProfile,
  updateProfileSchema,
  updateUserRole,
  updateUserRoleSchema,
} from "./users.controller.js";

const router = Router();

router.get("/me", verifyToken, asyncHandler(getMe));

router.patch(
  "/me",
  verifyToken,
  validateBody(updateProfileSchema),
  asyncHandler(updateProfile),
);

router.get("/", verifyToken, verifyAdmin, asyncHandler(listUsers));

router.patch(
  "/:id/role",
  verifyToken,
  verifyAdmin,
  validateBody(updateUserRoleSchema),
  asyncHandler(updateUserRole),
);

export default router;
