// Last resort when both the password and the recovery code are lost.
// Removes them from the database, so ADMIN_PASSWORD works again.
// Run:  node --env-file=.env.local scripts/reset-admin-password.mjs
import { MongoClient } from "mongodb";

const client = await new MongoClient(process.env.MONGODB_URI).connect();
const named = client.options.dbName && client.options.dbName !== "test" ? client.options.dbName : "aeonglobal";
const result = await client.db(process.env.MONGODB_DB || named).collection("settings").deleteMany({ _id: { $in: ["password", "recovery"] } });
console.log(result.deletedCount ? "Done. Sign in with ADMIN_PASSWORD, then set a new password." : "Nothing to reset. ADMIN_PASSWORD is already in use.");
await client.close();
