import type { RequestHandler } from "express";

/** Admins pass every role gate by design. */
export const verifyStudent: RequestHandler = (req, res, next) => {
  if (req.auth?.role !== "student" && req.auth?.role !== "admin") {
    res.status(403).json({ error: "FORBIDDEN", message: "Student role required" });
    return;
  }
  next();
};
