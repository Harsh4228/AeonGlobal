"use server";
import { tooMany } from "@/lib/auth";
import { getCatalog } from "@/lib/data";
import { getDb, nextId } from "@/lib/db";
import type { Line } from "@/lib/types";

export type SendState = { error?: string; ok?: boolean };

export async function sendEnquiry(input: { name: string; phone: string; city: string; note: string; website: string; lines: Line[] }): Promise<SendState> {
  const text = (v: unknown, max: number) => String(v ?? "").trim().slice(0, max);
  if (input.website) return { ok: true }; // a hidden field that only bots fill in
  const name = text(input.name, 80);
  const phone = text(input.phone, 20);
  if (!name) return { error: "Please enter your name." };
  if (!/^\+?[\d\s-]{10,18}$/.test(phone)) return { error: "Please enter a phone number we can call." };
  if (await tooMany("enquiry", 5, 30)) return { error: "Too many enquiries just now. Please use WhatsApp or call us." };

  // Never trust names or colours from the browser: rebuild every line from the database.
  const { products, colours } = await getCatalog();
  const items = (Array.isArray(input.lines) ? input.lines.slice(0, 50) : []).flatMap((l) => {
    const p = products.find((x) => x.slug === l?.slug);
    if (!p?.sizes.some((s) => s.label === l.size)) return [];
    const qty = Math.min(9999, Math.max(1, Math.floor(Number(l.qty)) || 1));
    return [{ name: p.name, size: l.size, colour: colours.find((c) => c.id === l.colour)?.name ?? "Any colour", qty }];
  });
  if (!items.length) return { error: "Your list is empty." };

  await (await getDb()).collection("enquiries").insertOne({
    id: await nextId("enquiries"), created: new Date().toISOString(), name, phone,
    city: text(input.city, 80), note: text(input.note, 1000), items, status: "new", memo: "",
  });
  return { ok: true };
}

export async function countView(slug: string) {
  if (typeof slug === "string") await (await getDb()).collection("products").updateOne({ slug }, { $inc: { views: 1 } });
}
