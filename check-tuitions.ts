import { connectDB, getDb, closeDB } from "./src/config/db.ts";

async function main() {
  try {
    await connectDB();

    const collection = getDb().collection("tuitions");

    console.log("TOTAL TUITION:", await collection.countDocuments());

    const summary = await collection.aggregate([
      {
        $group: {
          _id: {
            status: "$approvalStatus",
            active: "$isActive"
          },
          count: { $sum: 1 }
        }
      }
    ]).toArray();

    console.table(summary);
  } finally {
    await closeDB();
  }
}

main();
