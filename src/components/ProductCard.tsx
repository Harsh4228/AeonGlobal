"use client";
import Image from "next/image";
import Link from "next/link";
import { useShop } from "@/lib/shop";
import type { Product } from "@/lib/types";
import { sizeText, swatch } from "@/lib/util";

export default function ProductCard({ product: p }: { product: Product }) {
  const { colours, compare, toggleCompare } = useShop();
  const sizes = "(max-width:900px) 50vw, 300px";
  return (
    <article className="card">
      <Link href={`/products/${p.slug}`}>
        <div className="card-media">
          {p.photos.slice(0, 2).map((ph, i) => (
            // Each layer shows the whole handle over a blurred copy of its own photo.
            <div key={ph.src} className={i ? "layer second" : "layer"}>
              <Image src={ph.src} alt="" fill sizes="80px" className="backdrop" />
              <Image src={ph.src} alt={i ? "" : ph.alt} fill sizes={sizes} className="whole" />
            </div>
          ))}
        </div>
        <div className="card-body">
          <h3>{p.name}</h3>
          <p>{[p.meaning, sizeText(p)].filter(Boolean).join(" · ")}</p>
          <ul className="dots" aria-label="Colours">
            {colours.filter((c) => p.colours.includes(c.id)).map((c) => (
              <li key={c.id} style={{ background: swatch(c) }} title={c.name}><span className="sr-only">{c.name}</span></li>
            ))}
          </ul>
        </div>
      </Link>
      <label className="compare-check"><input type="checkbox" checked={compare.includes(p.slug)} onChange={() => toggleCompare(p.slug)} /> Compare</label>
    </article>
  );
}
