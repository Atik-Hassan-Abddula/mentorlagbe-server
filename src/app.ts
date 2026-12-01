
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

app.use(
  rateLimit({
    windowMs: 15 * 60 * 1000,
    limit: 100,
    standardHeaders: "draft-7",
    legacyHeaders: false,
    message: { error: "RATE_LIMITED" },
  }),
);

app.get("/health", (_req, res) => {
  res.json({ status: "ok", db: isDbConnected() ? "connected" : "connecting" });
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

app.use("/api", apiRouter);

app.use(errorHandler);

export default app;

