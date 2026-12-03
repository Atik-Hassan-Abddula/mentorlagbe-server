import { connectDB, getDb, closeDB } from "./src/config/db.ts";

async function main() {
  try {
    await connectDB();

    const c = getDb().collection("tuitions");

    console.log("Missing approvalStatus:", await c.countDocuments({
      approvalStatus: { $exists: false }
    }));

    console.log("Missing tutorId:", await c.countDocuments({
      tutorId: { $exists: false }
    }));

    console.log("Missing createdAt:", await c.countDocuments({
      createdAt: { $exists: false }
    }));
  } finally {
    await closeDB();
  }
}

main();
