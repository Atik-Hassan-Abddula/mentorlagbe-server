import { connectDB, getDb, closeDB } from "./src/config/db.ts";

async function main() {
  try {
    await connectDB();

    const collection = getDb().collection("tuitions");

    const result = await collection.find(
      { approvalStatus: { $exists: false } },
      {
        projection: {
          title: 1,
          subject: 1,
          tutorName: 1,
          approvalStatus: 1,
          isActive: 1
        }
      }
    ).limit(10).toArray();

    console.table(result);
  } finally {
    await closeDB();
  }
}

main();
