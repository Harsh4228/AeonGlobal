import type { Metadata } from "next";
import Image from "next/image";
import PrintButton from "@/components/PrintButton";
import { getCatalog, getSettings } from "@/lib/data";
import { categoryPath, formatPhone } from "@/lib/util";

export const metadata: Metadata = { title: "Catalogue", alternates: { canonical: "/catalogue" } };

export default async function PrintCatalogue() {
  const [{ products, categories, colours }, s] = await Promise.all([getCatalog(), getSettings()]);
  return (
    <div className="wrap section sheet">
      <h1>{s.businessName} catalogue</h1>
      <p className="lead">{s.contact} · {formatPhone(s)}<br />{s.address}{s.gstin && <><br />GSTIN {s.gstin}</>}</p>
      <div className="no-print actions">
        <PrintButton />
        {categories.filter((c) => c.pdf).map((c) => <a key={c.id} className="btn ghost" href={c.pdf} target="_blank" rel="noopener noreferrer">{c.name} PDF</a>)}
      </div>
      {products.map((p) => (
        <section key={p.id} className="sheet-item">
          <h2>{p.name}</h2>
          <p>{categoryPath(categories, p.categoryId)}</p>
          <div className="sheet-photos">
            {p.photos.slice(0, 3).map((ph) => <div key={ph.src}><Image src={ph.src} alt={ph.alt} fill sizes="300px" /></div>)}
          </div>
          <p>{p.sizes.map((z) => [z.label, z.weight && `${z.weight} g`, z.price].filter(Boolean).join(" · ")).join("   |   ")}</p>
          <p><strong>Colours:</strong> {colours.filter((c) => p.colours.includes(c.id)).map((c) => c.name).join(", ") || "—"}</p>
        </section>
      ))}
    </div>
  );
}
