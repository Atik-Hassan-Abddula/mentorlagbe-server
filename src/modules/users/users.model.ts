
import type { ObjectId } from "mongodb";
import { APP_COLLECTIONS } from "../../config/collections.js";
import { getDb } from "../../config/db.js";
import type { Role } from "../../types/index.js";

export interface UserDoc {
  _id: ObjectId;

  /** Id of the corresponding Better Auth user in `auth_users`. */
  authUserId: string;

  name: string;
  email: string;
  image?: string | null;

  // Student saved tuition bookmarks
  savedTuitionIds?: ObjectId[];

  phone?: string;
  bio?: string;
  role: Role;

  // Subscription plan: Free or Pro
  plan?: "free" | "pro";

  createdAt: Date;
  updatedAt: Date;
}

export type AuthUserProfile = Pick<
  UserDoc,
  "authUserId" | "name" | "email" | "image"
>;

export const usersCollection = () =>
  getDb().collection<UserDoc>(APP_COLLECTIONS.users);
