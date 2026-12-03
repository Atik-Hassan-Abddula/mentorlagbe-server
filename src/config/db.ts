
import { MongoClient, type Db } from "mongodb";
import { APP_COLLECTIONS } from "./collections.js";
import { env } from "./env.js";

const client = new MongoClient(env.MONGODB_URI, {
  serverSelectionTimeoutMS: 5000,
});

const db: Db = client.db(env.DB_NAME);
let connected = false;

export async function connectDB(): Promise<void> {
  if (connected) return;

  await client.connect();
  connected = true;

  // Indexes only touch the four allowed application collections.
  await Promise.all([
    // Users indexes
    db.collection(APP_COLLECTIONS.users).createIndex(
      { authUserId: 1 },
      { unique: true },
    ),

    db.collection(APP_COLLECTIONS.users).createIndex(
      { email: 1 },
      { unique: true },
    ),

    // Tuitions indexes
    db.collection(APP_COLLECTIONS.tuitions).createIndex({
      studentId: 1,
    }),

    // Applications indexes
    db.collection(APP_COLLECTIONS.applications).createIndex({
      tuitionId: 1,
    }),

    db.collection(APP_COLLECTIONS.applications).createIndex({
      tutorId: 1,
    }),

    // Payments indexes
    db.collection(APP_COLLECTIONS.payments).createIndex(
      { stripeSessionId: 1 },
      {
        unique: true,
        sparse: true,
      },
    ),

    db.collection(APP_COLLECTIONS.payments).createIndex(
      { stripeInvoiceId: 1 },
      {
        unique: true,
        sparse: true,
      },
    ),
  ]);
}

export function getDb(): Db {
  return db;
}

export function isDbConnected(): boolean {
  return connected;
}

export async function closeDB(): Promise<void> {
  if (!connected) return;

  await client.close();
  connected = false;
}
