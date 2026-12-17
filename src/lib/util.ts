import type { Category, Colour, Product, Settings } from "./types";

export const siteUrl = () =>
  process.env.NEXT_PUBLIC_SITE_URL || (process.env.VERCEL ? "https://aeonglobal.co.in" : "http://localhost:3000");
export const waLink = (number: string, text: string) => `https://wa.me/${number.replace(/\D/g, "")}?text=${encodeURIComponent(text)}`;
export const swatch = (c: Pick<Colour, "c1" | "c2">) => `linear-gradient(135deg,${c.c1},${c.c2})`;
export const slugify = (s: string) => s.toLowerCase().normalize("NFKD").replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "").slice(0, 60);
export const sizeText = (p: Pick<Product, "sizes">) =>
  p.sizes.length && p.sizes.every((s) => s.length) ? `${p.sizes.map((s) => s.length).join(" / ")} mm` : p.sizes.map((s) => s.label).join(" / ");
/** A category together with its sub-categories. */
export const branchIds = (categories: Category[], id: number) => [id, ...categories.filter((c) => c.parentId === id).map((c) => c.id)];
export const categoryPath = (categories: Category[], id: number) => {
  const own = categories.find((c) => c.id === id);
  return [categories.find((c) => c.id === own?.parentId)?.name, own?.name].filter(Boolean).join(" › ");
};
export const formatPhone = (s: Pick<Settings, "phone">) => s.phone.replace(/^\+91(\d{5})(\d{5})$/, "+91 $1 $2");

/** Returns what is wrong with a new password, or an empty string. */
export const passwordProblem = (p: string) =>
  p.length < 8 ? "Use at least 8 characters."
  : p.length > 128 ? "Use 128 characters or fewer."
  : !/[a-z]/i.test(p) || !/\d/.test(p) ? "Use both letters and numbers."
  : "";

export const usernameProblem = (u: string) =>
  /^[a-z0-9._@-]{3,60}$/.test(u) ? "" : "User ID needs 3 to 60 characters: letters, numbers, dot, dash, underscore or @.";
