// Last resort when nobody can sign in and no recovery code is left.
// Removes all admin accounts, so the first account is made again from ADMIN_PASSWORD (user ID "admin").
// Run:  node --env-file=.env.local scripts/reset-admin-password.mjs
import { MongoClient } from "mongodb";

const client = await new MongoClient(process.env.MONGODB_URI).connect();
const named = client.options.dbName && client.options.dbName !== "test" ? client.options.dbName : "aeonglobal";
const db = client.db(process.env.MONGODB_DB || named);
const { deletedCount } = await db.collection("users").deleteMany({});
await db.collection("settings").deleteMany({ _id: { $in: ["password", "recovery"] } });
console.log(`Removed ${deletedCount} account(s). Sign in as "${process.env.ADMIN_USERNAME || "admin"}" with ADMIN_PASSWORD.`);
await client.close();
