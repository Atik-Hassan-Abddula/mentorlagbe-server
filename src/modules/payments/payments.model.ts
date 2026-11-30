import type { ObjectId } from "mongodb";
import { APP_COLLECTIONS } from "../../config/collections.js";
import { getDb } from "../../config/db.js";

export type PaymentStatus = "pending" | "paid" | "failed";

export interface PaymentDoc {
  _id: ObjectId;
  userId: ObjectId;
  tuitionId?: ObjectId | null;
  provider: "stripe";
  stripeSessionId?: string | null;
  stripePaymentIntentId?: string | null;
  amount: number;
  currency: string;
  status: PaymentStatus;
  createdAt: Date;
  updatedAt: Date;
}

export const paymentsCollection = () =>
  getDb().collection<PaymentDoc>(APP_COLLECTIONS.payments);
