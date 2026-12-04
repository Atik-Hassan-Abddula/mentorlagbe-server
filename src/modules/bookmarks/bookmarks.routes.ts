
import { Router } from "express";
import { verifyToken } from "../../middlewares/verifyToken.js";
import { asyncHandler } from "../../utils/asyncHandler.js";
import {
  addBookmark,
  getBookmarks,
  removeBookmark,
} from "./bookmarks.controller.js";

const router = Router();

// Only students can access bookmark features.
router.use(verifyToken, (req, res, next) => {
  if (req.auth?.role !== "student") {
    res.status(403).json({
      error: "FORBIDDEN",
      message: "Only students can use bookmarks",
    });
    return;
  }

  next();
});

// Get all saved tuitions.
router.get("/", asyncHandler(getBookmarks));

// Save a tuition.
router.post("/:tuitionId", asyncHandler(addBookmark));

// Remove a saved tuition.
router.delete("/:tuitionId", asyncHandler(removeBookmark));

export default router;
