import type { Metadata } from "next";
import Link from "next/link";
import { getCatalog } from "@/lib/data";
import { swatch } from "@/lib/util";

export const metadata: Metadata = { title: "Colours", alternates: { canonical: "/finishes" } };

export default async function ColoursPage() {
  const { colours, products } = await getCatalog();
  return (
    <div className="wrap section">
      <h1>Colours</h1>
      <p className="lead">Swatches on screen are a guide only. Ask us to confirm the shade you want.</p>
      <ul className="finish-grid">
        {colours.map((c) => {
          const count = products.filter((p) => p.colours.includes(c.id)).length;
          return (
            <li key={c.id}>
              <i style={{ background: swatch(c) }} />
              <h2>{c.name}</h2>
              <p>{c.note}</p>
              <p><Link href={`/products?colour=${c.id}`}>{count} design{count === 1 ? "" : "s"} →</Link></p>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
