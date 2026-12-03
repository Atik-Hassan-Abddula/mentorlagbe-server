import { connectDB, getDb, closeDB } from "./src/config/db.ts";

async function main() {
  try {
    await connectDB();

    const tutors = await getDb()
      .collection("users")
      .find(
        { role: "tutor" },
        { projection: { name: 1, email: 1, role: 1 } }
      )
      .toArray();

    console.log("TOTAL TUTORS:", tutors.length);
    console.table(
      tutors.map((tutor) => ({
        _id: tutor._id.toString(),
        name: tutor.name,
        email: tutor.email,
        role: tutor.role,
      }))
    );
  } finally {
    await closeDB();
  }
}

main();
