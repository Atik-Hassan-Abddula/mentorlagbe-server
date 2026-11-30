import type { ObjectId } from "mongodb";
import { APP_COLLECTIONS } from "../../config/collections.js";
import { getDb } from "../../config/db.js";

export type ApplicationStatus = "pending" | "accepted" | "rejected";

export interface ApplicationDoc {
  _id: ObjectId;
  tuitionId: ObjectId;
  tutorId: ObjectId;
  coverLetter: string;
  status: ApplicationStatus;
  createdAt: Date;
  updatedAt: Date;
}

export const applicationsCollection = () =>
  getDb().collection<ApplicationDoc>(APP_COLLECTIONS.applications);
