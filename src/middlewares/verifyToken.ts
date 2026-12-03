
import type { RequestHandler } from "express";
import { verifyAccessToken } from "../services/token.service.js";

export const verifyToken: RequestHandler = (req, res, next) => {
  const header = req.header("authorization");

  if (!header?.startsWith("Bearer ")) {
    res.status(401).json({
      error: "UNAUTHORIZED",
      message: "Missing Bearer token",
    });
    return;
  }

  try {
    req.auth = verifyAccessToken(header.slice(7).trim());
    next();
  } catch {
    res.status(401).json({ error: "INVALID_TOKEN" });
  }
};
