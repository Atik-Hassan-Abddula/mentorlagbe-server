
import { toNodeHandler } from "better-auth/node";
import cors from "cors";
import express from "express";
import { rateLimit } from "express-rate-limit";
import helmet from "helmet";

import { auth } from "./config/better-auth.js";
import { isDbConnected } from "./config/db.js";
import { env } from "./config/env.js";

import { errorHandler } from "./middlewares/errorHandler.js";
import authRoutes from "./modules/auth/auth.routes.js";
import { stripeWebhook } from "./modules/payments/payments.controller.js";

import apiRouter from "./routes/index.js";
import { asyncHandler } from "./utils/asyncHandler.js";

const app = express();

app.disable("x-powered-by");

app.use(helmet());

app.use(
  cors({
    origin: env.CLIENT_URL,
    credentials: true,
    methods: ["GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"],
  }),
);

// Rate limiting is disabled in development.
// Production keeps the global limit: 100 requests per 15 minutes.
if (process.env.NODE_ENV !== "development") {
  app.use(
    rateLimit({
      windowMs: 15 * 60 * 1000,
      limit: 100,
      standardHeaders: "draft-7",
      legacyHeaders: false,
      message: { error: "RATE_LIMITED" },
    }),
  );
}

// Root API Welcome Route
app.get("/", (_req, res) => {
  res.status(200).json({
    success: true,
    message: "Welcome to MentorLagbe Backend API!",
    status: "running",
    health: "/health",
  });
});

// Health Check
app.get("/health", (_req, res) => {
  res.json({
    status: "ok",
    db: isDbConnected() ? "connected" : "connecting",
  });
});

// Custom authentication endpoints
app.use("/api/auth", authRoutes);

// Better Auth handler
app.all("/api/auth/*splat", toNodeHandler(auth));

// Stripe webhook needs raw request body
app.post(
  "/api/payments/webhook",
  express.raw({ type: "application/json" }),
  asyncHandler(stripeWebhook),
);

// JSON body parser
app.use(express.json({ limit: "1mb" }));

// Temporary payment debugging middleware
app.use("/api/payments", (req, res, next) => {
  console.log(
    "🔥 PAYMENT REQUEST RECEIVED:",
    req.method,
    req.originalUrl,
  );

  res.on("finish", () => {
    console.log(
      "🔥 PAYMENT RESPONSE:",
      req.method,
      req.originalUrl,
      res.statusCode,
    );
  });

  next();
});

// API routes
app.use("/api", apiRouter);

// Global error handler
app.use(errorHandler);

export default app;
