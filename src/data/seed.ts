// First-run content only. After that, everything is managed in /admin.
// Safe to run twice: every record is inserted only if its id is not there yet.
import type { Db } from "mongodb";
import { families, finishes, products } from "./products";
import { site } from "./site";
import { slugify } from "@/lib/util";

export async function seed(db: Db) {
  const put = async (name: string, docs: { id: number }[]) => {
    await db.collection(name).bulkWrite(docs.map((d) => ({ updateOne: { filter: { id: d.id }, update: { $setOnInsert: d }, upsert: true } })));
    await db.collection<{ _id: string; seq: number }>("counters").updateOne({ _id: name }, { $max: { seq: docs.length } }, { upsert: true });
  };

  const categories = [
    { id: 1, slug: "glass-door-handles", name: "Glass Door Handles", description: "Cast aluminium pull handles for glass doors.", parentId: null, sort: 1, visible: true, pdf: "" },
    ...families.map((name, i) => ({ id: i + 2, slug: slugify(name), name, description: "", parentId: 1, sort: i + 1, visible: true, pdf: "" })),
  ];
  const colourKeys = Object.keys(finishes) as (keyof typeof finishes)[];
  const colours = colourKeys.map((key, i) => {
    const stops = finishes[key].swatch.match(/#[0-9a-f]{6}/gi)!;
    return { id: i + 1, name: finishes[key].name, c1: stops[0], c2: stops[stops.length - 1], note: finishes[key].note, sort: i + 1 };
  });

  await put("categories", categories);
  await put("colours", colours);
  await put("products", products.map((p) => ({
    id: p.no, slug: p.slug, name: p.name, meaning: p.meaning,
    categoryId: categories.find((c) => c.name === p.family)!.id,
    summary: p.summary, material: "Aluminium", sizes: p.sizes,
    colours: p.finishes.map((f) => colourKeys.indexOf(f) + 1),
    photos: p.photos.map(({ src, alt }) => ({ src, alt })),
    featured: ["new-kesh-lion", "horse", "haran-deer"].includes(p.slug), visible: true, sort: p.no, views: 0,
  })));

  await db.collection<{ _id: string; value: unknown }>("settings").updateOne(
    { _id: "site" },
    { $setOnInsert: { value: {
      businessName: site.name, contact: site.contact, contact2: "", phone2: "", legalName: site.legalName, gstin: site.gstin,
      address: site.address, since: String(site.since), phone: site.phone, whatsapp: site.whatsapp, email: "",
      heroEyebrow: "Rajkot · Cast aluminium", heroTitle: "The first thing every guest", heroHighlight: "touches.",
      heroText: "Lions, peacocks, stags and carved flowers, cast as door handles. Choose a design, pick a size and colour, and send us your enquiry.",
      announcement: "",
    } } },
    { upsert: true },
  );
}
