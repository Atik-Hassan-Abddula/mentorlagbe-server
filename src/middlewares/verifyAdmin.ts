import type { RequestHandler } from "express";

export const verifyAdmin: RequestHandler = (req, res, next) => {
  if (req.auth?.role !== "admin") {
    res.status(403).json({ error: "FORBIDDEN", message: "Admin role required" });
    return;
  }
  next();
};
