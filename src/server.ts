import app from "./app.js";
import { closeDB, connectDB } from "./config/db.js";
import { env } from "./config/env.js";

const server = app.listen(env.PORT, () => {
  console.log(`MentorLagbe API listening on http://localhost:${env.PORT}`);
});

void connectDB()
  .then(() => console.log("MongoDB connected"))
  .catch((error: unknown) => {
    console.error(
      "MongoDB connection failed:",
      error instanceof Error ? error.message : String(error),
    );
  });

async function shutdown(): Promise<void> {
  server.close();
  await closeDB();
  process.exit(0);
}

process.on("SIGINT", () => void shutdown());
process.on("SIGTERM", () => void shutdown());
