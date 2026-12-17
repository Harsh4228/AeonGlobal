import type { MetadataRoute } from "next";
import { getCatalog } from "@/lib/data";
import { siteUrl } from "@/lib/util";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const { products } = await getCatalog();
  return ["", "/products", "/finishes", "/catalogue", "/contact", ...products.map((p) => `/products/${p.slug}`)].map((path) => ({ url: `${siteUrl()}${path}` }));
}
