
import type { ObjectId } from "mongodb";
import { APP_COLLECTIONS } from "../../config/collections.js";
import { getDb } from "../../config/db.js";

export type TuitionMode = "Online" | "Offline";

export type TuitionApprovalStatus =
  | "pending"
  | "approved"
  | "rejected";

export interface TuitionDoc {
  _id: ObjectId;
  tutorId: ObjectId;

  title: string;
  subject: string;
  classLevel: string;
  mode: TuitionMode;
  location: string;
  monthlyFee: number;
  daysPerWeek: number;
  bannerImage?: string;
  description: string;

  tutorName: string;
  tutorEmail: string;

  approvalStatus: TuitionApprovalStatus;
  isActive: boolean;

  createdAt: Date;
  updatedAt: Date;
}

export const tuitionsCollection = () =>
  getDb().collection<TuitionDoc>(APP_COLLECTIONS.tuitions);
