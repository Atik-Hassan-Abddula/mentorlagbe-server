import type { RequestHandler } from "express";

/** Admins pass every role gate by design. */
export const verifyTutor: RequestHandler = (req, res, next) => {
  if (req.auth?.role !== "tutor" && req.auth?.role !== "admin") {
    res.status(403).json({ error: "FORBIDDEN", message: "Tutor role required" });
    return;
  }
  next();
};
