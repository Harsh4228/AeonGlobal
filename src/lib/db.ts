import "server-only";
import { randomBytes } from "node:crypto";
import { MongoClient, type Db } from "mongodb";
import { seed } from "@/data/seed";

const store = globalThis as unknown as { ptDb?: Promise<Db> };

async function open() {
  const uri = process.env.MONGODB_URI;
  if (!uri) throw new Error("MONGODB_URI is not set. Copy .env.example to .env.local.");
  const client = await new MongoClient(uri, { serverSelectionTimeoutMS: 8000, ignoreUndefined: true }).connect();
  // A connection string without a database name would silently use "test".
  const named = client.options.dbName && client.options.dbName !== "test" ? client.options.dbName : "aeonglobal";
  const db = client.db(process.env.MONGODB_DB || named);
  await Promise.all([
    db.collection("products").createIndex({ slug: 1 }, { unique: true }),
    db.collection("categories").createIndex({ slug: 1 }, { unique: true }),
    db.collection("users").createIndex({ username: 1 }, { unique: true }),
    db.collection("hits").createIndex({ at: 1 }, { expireAfterSeconds: 3600 }),
  ]);
  if (!(await db.collection<Setting>("settings").findOne({ _id: "secret" }))) {
    await seed(db);
    await db.collection<Setting>("settings").updateOne({ _id: "secret" }, { $setOnInsert: { value: randomBytes(32).toString("hex") } }, { upsert: true });
  }
  return db;
}

export function getDb() {
  store.ptDb ??= open().catch((error) => {
    store.ptDb = undefined; // try again on the next request
    throw error;
  });
  return store.ptDb;
}

type Setting = { _id: string; value: unknown };

export async function getSetting<T = string>(key: string) {
  return (await (await getDb()).collection<Setting>("settings").findOne({ _id: key }))?.value as T | undefined;
}
export async function setSetting(key: string, value: unknown) {
  await (await getDb()).collection<Setting>("settings").updateOne({ _id: key }, { $set: { value } }, { upsert: true });
}
export async function nextId(name: string) {
  const counter = await (await getDb())
    .collection<{ _id: string; seq: number }>("counters")
    .findOneAndUpdate({ _id: name }, { $inc: { seq: 1 } }, { upsert: true, returnDocument: "after" });
  return counter!.seq;
}
