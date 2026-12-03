
import type { ErrorRequestHandler } from "express";
import { ZodError } from "zod";
import { env } from "../config/env.js";
import { AppError } from "../utils/AppError.js";

export const errorHandler: ErrorRequestHandler = (err, req, res, _next) => {
  if (err instanceof ZodError) {
    res.status(400).json({
      error: "VALIDATION_ERROR",
      details: err.issues.map((issue) => ({
        path: issue.path.join("."),
        message: issue.message,
      })),
    });
    return;
  }

  if (err instanceof AppError) {
    console.error("\n========== APP ERROR ==========");
    console.error("Request:", req.method, req.originalUrl);
    console.error("Status:", err.statusCode);
    console.error("Error Code:", err.code);
    console.error("Message:", err.message);
    console.error("Stack Trace:", err.stack);
    console.error("================================\n");

    res.status(err.statusCode).json({
      error: err.code,
      message: err.message,
    });
    return;
  }

  if (
    err instanceof Error &&
    (err.name === "JsonWebTokenError" ||
      err.name === "TokenExpiredError")
  ) {
    res.status(401).json({
      error: "INVALID_TOKEN",
    });
    return;
  }

  console.error("Unexpected Server Error:", err);

  res.status(500).json({
    error: "INTERNAL_SERVER_ERROR",
    ...(env.NODE_ENV === "development"
      ? {
          message:
            err instanceof Error ? err.message : String(err),
        }
      : {}),
  });
};
