
import { ObjectId } from "mongodb";
import type { Role } from "../../types/index.js";
import {
  usersCollection,
  type AuthUserProfile,
  type UserDoc,
} from "./users.model.js";

type UpdateProfileInput = {
  name?: string;
  image?: string | null;
  phone?: string;
  bio?: string;
};

export const usersService = {
  /** Called from the Better Auth `user.create.after` database hook. */
  async ensureProfileFromAuthUser(profile: AuthUserProfile): Promise<UserDoc> {
    const now = new Date();

    const user = await usersCollection().findOneAndUpdate(
      { authUserId: profile.authUserId },
      {
        $setOnInsert: {
          authUserId: profile.authUserId,
          name: profile.name,
          email: profile.email,
          image: profile.image ?? null,
          role: "student" satisfies Role,
          createdAt: now,
        },
        $set: { updatedAt: now },
      },
      { upsert: true, returnDocument: "after" },
    );

    if (!user) {
      throw new Error("Failed to create application user profile");
    }

    return user;
  },

  async findByAuthUserId(authUserId: string): Promise<UserDoc | null> {
    return usersCollection().findOne({ authUserId });
  },

  async findById(userId: string): Promise<UserDoc | null> {
    if (!/^[0-9a-fA-F]{24}$/.test(userId)) {
      return null;
    }

    return usersCollection().findOne({
      _id: new ObjectId(userId),
    });
  },

  async updateProfile(
    authUserId: string,
    input: UpdateProfileInput,
  ): Promise<UserDoc | null> {
    return usersCollection().findOneAndUpdate(
      { authUserId },
      {
        $set: {
          ...input,
          updatedAt: new Date(),
        },
      },
      { returnDocument: "after" },
    );
  },

  async setRole(authUserId: string, role: Role): Promise<UserDoc | null> {
    return usersCollection().findOneAndUpdate(
      { authUserId },
      { $set: { role, updatedAt: new Date() } },
      { returnDocument: "after" },
    );
  },

  /** Update a user's subscription plan using the application user ID. */
  async updatePlan(
    userId: string,
    plan: "free" | "pro",
  ): Promise<UserDoc | null> {
    if (!/^[0-9a-fA-F]{24}$/.test(userId)) {
      return null;
    }

    return usersCollection().findOneAndUpdate(
      { _id: new ObjectId(userId) },
      {
        $set: {
          plan,
          updatedAt: new Date(),
        },
      },
      { returnDocument: "after" },
    );
  },

  async list(): Promise<UserDoc[]> {
    return usersCollection()
      .find({}, { projection: { authUserId: 0 } })
      .toArray();
  },
};
