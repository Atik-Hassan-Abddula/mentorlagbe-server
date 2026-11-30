import type { ObjectId } from "mongodb";
import { APP_COLLECTIONS } from "../../config/collections.js";
import { getDb } from "../../config/db.js";

export type TuitionStatus = "open" | "assigned" | "closed";

export interface TuitionDoc {
  _id: ObjectId;
  studentId: ObjectId;
  title: string;
  subject: string;
  description: string;
  budget: number;
  status: TuitionStatus;
  createdAt: Date;
  updatedAt: Date;
}

export const tuitionsCollection = () =>
  getDb().collection<TuitionDoc>(APP_COLLECTIONS.tuitions);
