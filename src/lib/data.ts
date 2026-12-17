import "server-only";
import { cache } from "react";
import { connection } from "next/server";
import { getDb, getSetting } from "./db";
import type { Category, Colour, Enquiry, Product, Settings } from "./types";
import { branchIds } from "./util";

// connection() keeps these out of the build, so edits in the admin panel show at once.
async function all<T>(name: string, sort: Record<string, 1 | -1> = { sort: 1, name: 1 }) {
  await connection();
  return (await (await getDb()).collection(name).find({}, { projection: { _id: 0 } }).sort(sort).toArray()) as unknown as T[];
}

export const getSettings = cache(async () => {
  await connection();
  // Fields added after the first set-up start out empty.
  const site = (await getSetting<Settings>("site"))!;
  return { ...site, contact2: site.contact2 ?? "", phone2: site.phone2 ?? "" };
});
export const getCategories = cache(() => all<Category>("categories"));
export const getColours = cache(() => all<Colour>("colours"));
export const getProducts = cache(() => all<Product>("products"));
export const getEnquiries = () => all<Enquiry>("enquiries", { id: -1 });

/** Only what visitors may see: hidden products, and anything inside a hidden category, are left out. */
export const getCatalog = cache(async () => {
  const [categories, products, colours] = await Promise.all([getCategories(), getProducts(), getColours()]);
  const hidden = new Set(categories.filter((c) => !c.visible).flatMap((c) => branchIds(categories, c.id)));
  return {
    categories: categories.filter((c) => !hidden.has(c.id)),
    products: products.filter((p) => p.visible && !hidden.has(p.categoryId)),
    colours,
  };
});
