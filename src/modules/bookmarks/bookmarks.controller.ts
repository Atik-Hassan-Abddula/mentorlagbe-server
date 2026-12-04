
import type { RequestHandler } from "express";
import { AppError } from "../../utils/AppError.js";
import { bookmarksService } from "./bookmarks.service.js";

function getTuitionId(params: Record<string, string | string[]>): string {
  const id = params.tuitionId;

  if (typeof id !== "string" || !id) {
    throw new AppError(400, "Invalid tuition ID", "INVALID_TUITION_ID");
  }

  return id;
}

// Student: Get all saved tuitions.
export const getBookmarks: RequestHandler = async (req, res) => {
  if (!req.auth) {
    throw new AppError(401, "Unauthorized", "UNAUTHORIZED");
  }

  const bookmarks = await bookmarksService.list(req.auth.userId);

  res.status(200).json({
    success: true,
    results: bookmarks.length,
    data: bookmarks,
  });
};

// Student: Save a tuition.
export const addBookmark: RequestHandler = async (req, res) => {
  if (!req.auth) {
    throw new AppError(401, "Unauthorized", "UNAUTHORIZED");
  }

  const result = await bookmarksService.add(
    req.auth.userId,
    getTuitionId(req.params),
  );

  res.status(200).json({
    success: true,
    message: "Tuition bookmarked successfully",
    data: result,
  });
};

// Student: Remove a saved tuition.
export const removeBookmark: RequestHandler = async (req, res) => {
  if (!req.auth) {
    throw new AppError(401, "Unauthorized", "UNAUTHORIZED");
  }

  const result = await bookmarksService.remove(
    req.auth.userId,
    getTuitionId(req.params),
  );

  res.status(200).json({
    success: true,
    message: "Bookmark removed successfully",
    data: result,
  });
};
