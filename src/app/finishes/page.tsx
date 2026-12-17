import type { Metadata } from "next";
import Link from "next/link";
import { finishes, products, type FinishId } from "@/data/products";

export const metadata: Metadata = { title: "Finishes", alternates: { canonical: "/finishes" } };

export default function FinishesPage() {
  return (
    <div className="wrap section">
      <h1>Finishes</h1>
      <p className="lead">Gold, rose gold, antique, black antique and PVD. Swatches on screen are a guide only, and catalogue photos may show other shades.</p>
      <ul className="finish-grid">
        {(Object.keys(finishes) as FinishId[]).map((id) => (
          <li key={id}>
            <i style={{ background: finishes[id].swatch }} />
            <h2>{finishes[id].name}</h2>
            <p>{finishes[id].note}</p>
            <p>{products.filter((p) => p.finishes.includes(id)).map((p, i) => (
              <span key={p.slug}>{i > 0 && ", "}<Link href={`/products/${p.slug}`}>{p.name}</Link></span>
            ))}</p>
          </li>
        ))}
      </ul>
    </div>
  );
}
