import "server-only";
import { createHash, randomBytes } from "node:crypto";
import { mkdir, unlink, writeFile } from "node:fs/promises";
import path from "node:path";
import { getDb } from "./db";

const FOLDER = "aeonglobal";
export type Kind = "image" | "pdf";
export type Ticket = { url: string; fields: Record<string, string> };

export const uploadDir = () => path.join(/* turbopackIgnore: true */ process.cwd(), "data", "uploads");

export function cloudinary() {
  const { CLOUDINARY_CLOUD_NAME: cloud, CLOUDINARY_API_KEY: key, CLOUDINARY_API_SECRET: secret } = process.env;
  return cloud && /^[\w-]+$/.test(cloud) && key && secret ? { cloud, key, secret } : null;
}

// Cloudinary signature: the parameters sorted by name, joined, followed by the secret, hashed with SHA-1.
const signed = (params: Record<string, string>, c: NonNullable<ReturnType<typeof cloudinary>>) => ({
  ...params,
  api_key: c.key,
  signature: createHash("sha1").update(Object.keys(params).sort().map((k) => `${k}=${params[k]}`).join("&") + c.secret).digest("hex"),
});

/** Where the browser should send a file. The API secret never leaves the server. */
export function ticket(kind: Kind): Ticket {
  const c = cloudinary();
  if (!c) return { url: "/admin/upload", fields: { kind } };
  const params: Record<string, string> = { folder: FOLDER, timestamp: String(Math.floor(Date.now() / 1000)) };
  if (kind === "image") params.allowed_formats = "jpg,jpeg,png,webp";
  return { url: `https://api.cloudinary.com/v1_1/${c.cloud}/${kind === "pdf" ? "raw" : "image"}/upload`, fields: signed(params, c) };
}

/** Accept only addresses that this site itself created. */
export function ownSrc(src: unknown): src is string {
  if (typeof src !== "string") return false;
  const c = cloudinary();
  return /^\/(products\/[\w-]+\.jpg|media\/[a-f0-9]{24}\.(jpg|png|webp|pdf))$/.test(src) ||
    (!!c && src.startsWith(`https://res.cloudinary.com/${c.cloud}/`) && src.includes(`/upload/`) && src.includes(`/${FOLDER}/`));
}

// The type is decided from the first bytes, never from the file name or the browser's claim.
const sniff = (b: Buffer) => {
  if (b.subarray(0, 3).equals(Buffer.from([0xff, 0xd8, 0xff]))) return "jpg";
  if (b.subarray(0, 4).equals(Buffer.from([0x89, 0x50, 0x4e, 0x47]))) return "png";
  if (b.toString("ascii", 0, 4) === "RIFF" && b.toString("ascii", 8, 12) === "WEBP") return "webp";
  if (b.toString("ascii", 0, 5) === "%PDF-") return "pdf";
};

export async function saveLocal(file: File, kind: Kind) {
  const limit = kind === "pdf" ? 20 : 8;
  if (file.size > limit * 1024 * 1024) throw new Error(`${file.name} is larger than ${limit} MB.`);
  const bytes = Buffer.from(await file.arrayBuffer());
  const ext = sniff(bytes);
  if (!ext || (kind === "pdf") !== (ext === "pdf")) throw new Error(`${file.name} is not a ${kind === "pdf" ? "PDF" : "JPG, PNG or WEBP image"}.`);
  const name = `${randomBytes(12).toString("hex")}.${ext}`;
  await mkdir(uploadDir(), { recursive: true });
  await writeFile(path.join(uploadDir(), name), bytes);
  return `/media/${name}`;
}

/** Deletes uploaded files that no product or category points to any more. */
export async function removeUnused(candidates: string[]) {
  const db = await getDb();
  for (const src of candidates.filter(ownSrc)) {
    if (src.startsWith("/products/")) continue;
    if ((await db.collection("products").findOne({ "photos.src": src })) || (await db.collection("categories").findOne({ pdf: src }))) continue;
    if (src.startsWith("/media/")) {
      await unlink(path.join(uploadDir(), src.slice("/media/".length))).catch(() => {});
      continue;
    }
    const c = cloudinary()!;
    const match = /\/(image|raw)\/upload\/(?:v\d+\/)?(.+)$/.exec(src);
    if (!match) continue;
    const [, type, rest] = match;
    const publicId = decodeURIComponent(type === "raw" ? rest : rest.replace(/\.\w+$/, ""));
    await fetch(`https://api.cloudinary.com/v1_1/${c.cloud}/${type}/destroy`, {
      method: "POST",
      body: new URLSearchParams(signed({ invalidate: "true", public_id: publicId, timestamp: String(Math.floor(Date.now() / 1000)) }, c)),
    }).catch(() => {}); // a leftover file is harmless; a failed save is not
  }
}
