import { isAdmin } from "@/lib/auth";
import { getCategories, getColours, getEnquiries, getProducts, getSettings } from "@/lib/data";

// Cells starting with = + - @ would run as formulas in Excel, so prefix them with a quote.
const cell = (v: unknown) => {
  const s = String(v ?? "");
  return `"${(/^[=+\-@\t\r]/.test(s) ? `'${s}` : s).replace(/"/g, '""')}"`;
};
const file = (body: string, type: string, name: string) =>
  new Response(body, { headers: { "Content-Type": `${type}; charset=utf-8`, "Content-Disposition": `attachment; filename="${name}"` } });

export async function GET(_: Request, { params }: { params: Promise<{ kind: string }> }) {
  if (!(await isAdmin())) return new Response("Please sign in.", { status: 401 });
  const { kind } = await params;
  const day = new Date().toISOString().slice(0, 10);
  if (kind === "enquiries") {
    const rows = (await getEnquiries()).map((e) => [e.created, e.name, e.phone, e.city, e.items.map((i) => `${i.name} ${i.size} ${i.colour} x${i.qty}`).join("; "), e.note, e.status, e.memo]);
    const csv = [["Date", "Name", "Phone", "City", "Items", "Note", "Status", "Private note"], ...rows].map((r) => r.map(cell).join(",")).join("\r\n");
    return file("﻿" + csv, "text/csv", `enquiries-${day}.csv`);
  }
  if (kind === "backup") {
    const [settings, categories, colours, products, enquiries] = await Promise.all([getSettings(), getCategories(), getColours(), getProducts(), getEnquiries()]);
    return file(JSON.stringify({ settings, categories, colours, products, enquiries }, null, 2), "application/json", `backup-${day}.json`);
  }
  return new Response("Not found", { status: 404 });
}
