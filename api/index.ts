
import type { VercelRequest, VercelResponse } from "@vercel/node";

import app from "../src/app.js";
import { connectDB } from "../src/config/db.js";

let dbConnection: Promise<void> | null = null;

export default async function handler(
  req: VercelRequest,
  res: VercelResponse,
): Promise<void> {
  try {
    if (!dbConnection) {
      dbConnection = connectDB().catch((error: unknown) => {
        dbConnection = null;
        throw error;
      });
    }

    await dbConnection;

    app(req, res);
  } catch (error: unknown) {
    console.error("Vercel API initialization failed:", error);

    res.status(500).json({
      success: false,
      message: "Internal server error",
    });
  }
}
