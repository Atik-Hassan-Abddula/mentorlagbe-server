import type { Server } from "node:http";
import app from "./app.js";
import { closeDB, connectDB } from "./config/db.js";
import { env } from "./config/env.js";

let server: Server | undefined;
let shuttingDown = false;

async function startServer(): Promise<void> {
  try {
    await connectDB();
    console.log("MongoDB connected");
  } catch (error: unknown) {
    console.error(
      "MongoDB connection failed:",
      error instanceof Error ? error.message : String(error),
    );
    process.exitCode = 1;
    return;
  }

  server = app.listen(env.PORT, () => {
    console.log(`MentorLagbe API listening on http://localhost:${env.PORT}`);
  });
}

async function shutdown(): Promise<void> {
  if (shuttingDown) return;
  shuttingDown = true;

  console.log("Shutting down…");

  try {
    if (server) {
      await new Promise<void>((resolve, reject) => {
        server!.close((err) => (err ? reject(err) : resolve()));
      });
    }
    await closeDB();
  } catch (error: unknown) {
    console.error(
      "Shutdown error:",
      error instanceof Error ? error.message : String(error),
    );
  }

  process.exit(0);
}

process.on("SIGINT", () => void shutdown());
process.on("SIGTERM", () => void shutdown());

void startServer();
