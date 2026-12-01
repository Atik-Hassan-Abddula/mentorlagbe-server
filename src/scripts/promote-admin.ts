import { connectDB, closeDB } from "../config/db.js";
import { env } from "../config/env.js";
import { usersCollection } from "../modules/users/users.model.js";

async function promoteAdmin() {
  if (env.NODE_ENV !== "development") {
    throw new Error("Admin promotion is allowed only in development.");
  }

  const email = process.argv[2]?.trim().toLowerCase();

  if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    throw new Error("Please provide a valid email address.");
  }

  try {
    await connectDB();

    const user = await usersCollection().findOneAndUpdate(
      { email },
      {
        $set: {
          role: "admin",
          updatedAt: new Date(),
        },
      },
      { returnDocument: "after" },
    );

    if (!user) {
      throw new Error(`No user found with email: ${email}`);
    }

    console.log("Admin role assigned successfully.");
    console.log("Email:", user.email);
    console.log("Role:", user.role);
  } finally {
    await closeDB();
  }
}

promoteAdmin().catch((error: unknown) => {
  console.error("Admin promotion failed:", error);
  process.exitCode = 1;
});
