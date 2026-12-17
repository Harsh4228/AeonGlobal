import "server-only";
import { createHmac, randomBytes, randomInt, scryptSync, timingSafeEqual } from "node:crypto";
import { cookies, headers } from "next/headers";
import { redirect } from "next/navigation";
import { getDb, getSetting, setSetting } from "./db";

const COOKIE = "pt_admin";
const DAYS = 7;

const equal = (a: string, b: string) => {
  const x = Buffer.from(a), y = Buffer.from(b);
  return x.length === y.length && timingSafeEqual(x, y);
};
const hash = (password: string, salt = randomBytes(16).toString("hex")) => `${salt}:${scryptSync(password, salt, 64).toString("hex")}`;

// The signature includes the password, so changing it signs out every other device.
const sign = async (expires: number) =>
  createHmac("sha256", (await getSetting("secret"))!)
    .update(`${expires}:${(await getSetting("password")) ?? process.env.ADMIN_PASSWORD ?? ""}`)
    .digest("hex");

const envPassword = () => ((process.env.ADMIN_PASSWORD?.length ?? 0) >= 8 ? process.env.ADMIN_PASSWORD! : "");
export const passwordConfigured = async () => !!(await getSetting("password")) || !!envPassword();

export async function checkPassword(password: string) {
  const stored = await getSetting("password");
  if (stored) return equal(hash(password, stored.split(":")[0]), stored);
  return !!envPassword() && equal(password, envPassword());
}
export const savePassword = (password: string) => setSetting("password", hash(password));

// Recovery code: shown once, stored only as a hash, and replaced after every use.
const plain = (code: string) => code.toUpperCase().replace(/[^A-Z0-9]/g, "");
export async function newRecoveryCode() {
  const letters = "ABCDEFGHJKMNPQRSTUVWXYZ23456789"; // no look-alikes such as 0/O or 1/I
  const code = Array.from({ length: 20 }, () => letters[randomInt(letters.length)]).join("");
  await setSetting("recovery", hash(code));
  return code.match(/.{5}/g)!.join("-");
}
export const hasRecoveryCode = async () => !!(await getSetting("recovery"));
export async function checkRecoveryCode(code: string) {
  const stored = await getSetting("recovery");
  return !!stored && equal(hash(plain(code), stored.split(":")[0]), stored);
}

export async function startSession() {
  const expires = Date.now() + DAYS * 864e5;
  (await cookies()).set(COOKIE, `${expires}.${await sign(expires)}`, {
    httpOnly: true, sameSite: "lax", secure: process.env.NODE_ENV === "production", path: "/", maxAge: DAYS * 86400,
  });
}
export const endSession = async () => void (await cookies()).delete(COOKIE);

export async function isAdmin() {
  const [expires, signature] = ((await cookies()).get(COOKIE)?.value ?? "").split(".");
  return !!signature && Number(expires) > Date.now() && equal(signature, await sign(Number(expires)));
}
export async function requireAdmin() {
  if (!(await isAdmin())) redirect("/admin/login");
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
