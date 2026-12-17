import "server-only";
import { createHmac, randomBytes, randomInt, scryptSync, timingSafeEqual } from "node:crypto";
import { cookies, headers } from "next/headers";
import { redirect } from "next/navigation";
import { getDb, getSetting, nextId } from "./db";

const COOKIE = "pt_admin";
const DAYS = 7;

const equal = (a: string, b: string) => {
  const x = Buffer.from(a), y = Buffer.from(b);
  return x.length === y.length && timingSafeEqual(x, y);
};
const hash = (password: string, salt = randomBytes(16).toString("hex")) => `${salt}:${scryptSync(password, salt, 64).toString("hex")}`;

export type User = { id: number; username: string; password: string; recovery?: string; created: string };
const matches = (value: string, stored: string) => equal(hash(value, stored.split(":")[0]), stored);
const envPassword = () => ((process.env.ADMIN_PASSWORD?.length ?? 0) >= 8 ? process.env.ADMIN_PASSWORD! : "");
export const cleanUsername = (value: string) => value.trim().toLowerCase();

/** The accounts collection. The first account is made from ADMIN_PASSWORD (or a password saved earlier). */
async function users() {
  const db = await getDb();
  const list = db.collection<User>("users");
  if (await list.findOne({})) return list;
  const password = (await getSetting("password")) ?? (envPassword() ? hash(envPassword()) : "");
  if (!password) return list;
  try {
    await list.insertOne({
      id: await nextId("users"),
      username: cleanUsername(process.env.ADMIN_USERNAME || "admin"),
      password,
      recovery: await getSetting("recovery"),
      created: new Date().toISOString(),
    });
    await db.collection<{ _id: string }>("settings").deleteMany({ _id: { $in: ["password", "recovery"] } });
  } catch (error) {
    if ((error as { code?: number }).code !== 11000) throw error; // another request created it first
  }
  return list;
}

export const hasAccounts = async () => !!(await (await users()).findOne({}));
export const listUsers = async () =>
  (await (await users()).find().sort({ id: 1 }).toArray()).map(({ id, username, created }) => ({ id, username, created }));
export const findUser = async (username: string) => (await users()).findOne({ username: cleanUsername(username) });

export async function checkLogin(username: string, password: string) {
  const user = await findUser(username);
  // Hash even for an unknown name, so the reply takes the same time.
  if (!user) return void hash(password);
  return matches(password, user.password) ? user : undefined;
}

/** Returns false when the name is already taken. */
export async function createUser(username: string, password: string) {
  try {
    await (await users()).insertOne({ id: await nextId("users"), username, password: hash(password), created: new Date().toISOString() });
    return true;
  } catch (error) {
    if ((error as { code?: number }).code === 11000) return false;
    throw error;
  }
}
export async function renameUser(id: number, username: string) {
  try {
    await (await users()).updateOne({ id }, { $set: { username } });
    return true;
  } catch (error) {
    if ((error as { code?: number }).code === 11000) return false;
    throw error;
  }
}
export const savePassword = async (id: number, password: string) => void (await (await users()).updateOne({ id }, { $set: { password: hash(password) } }));
export const removeUser = async (id: number) => void (await (await users()).deleteOne({ id }));

// Recovery code: one per account, shown once, stored only as a hash, replaced after every use.
const plain = (code: string) => code.toUpperCase().replace(/[^A-Z0-9]/g, "");
export async function newRecoveryCode(id: number) {
  const letters = "ABCDEFGHJKMNPQRSTUVWXYZ23456789"; // no look-alikes such as 0/O or 1/I
  const code = Array.from({ length: 20 }, () => letters[randomInt(letters.length)]).join("");
  await (await users()).updateOne({ id }, { $set: { recovery: hash(code) } });
  return code.match(/.{5}/g)!.join("-");
}
export const checkRecoveryCode = (user: User, code: string) => !!user.recovery && matches(plain(code), user.recovery);

// The signature includes the password hash, so changing a password signs out that account everywhere.
const sign = async (user: User, expires: number) =>
  createHmac("sha256", (await getSetting("secret"))!).update(`${user.id}:${expires}:${user.password}`).digest("hex");

export async function startSession(id: number) {
  const user = await (await users()).findOne({ id });
  if (!user) return;
  const expires = Date.now() + DAYS * 864e5;
  (await cookies()).set(COOKIE, `${user.id}.${expires}.${await sign(user, expires)}`, {
    httpOnly: true, sameSite: "lax", secure: process.env.NODE_ENV === "production", path: "/", maxAge: DAYS * 86400,
  });
}
export const endSession = async () => void (await cookies()).delete(COOKIE);

export async function currentUser() {
  const [id, expires, signature] = ((await cookies()).get(COOKIE)?.value ?? "").split(".");
  if (!signature || Number(expires) <= Date.now()) return null;
  const user = await (await users()).findOne({ id: Number(id) });
  return user && equal(signature, await sign(user, Number(expires))) ? user : null;
}
export const isAdmin = async () => !!(await currentUser());
export async function requireAdmin() {
  const user = await currentUser();
  if (!user) redirect("/admin/login");
  return user;
}

/** Counts attempts in the database, so the limit also holds across several server instances. */
export async function tooMany(action: string, limit: number, minutes: number) {
  const ip = (await headers()).get("x-forwarded-for")?.split(",")[0].trim() || "local";
  const hits = (await getDb()).collection("hits");
  const since = new Date(Date.now() - minutes * 60_000);
  await hits.insertOne({ action, ip, at: new Date() });
  // The overall cap still limits callers who forge the forwarding header.
  const [mine, total] = await Promise.all([hits.countDocuments({ action, ip, at: { $gt: since } }), hits.countDocuments({ action, at: { $gt: since } })]);
  return mine > limit || total > limit * 6;
}
