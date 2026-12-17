import Image from "next/image";
import Link from "next/link";
import { finishes, type Product } from "@/data/products";

export const sizeText = (p: Product) =>
  p.sizes.every((s) => s.length) ? `${p.sizes.map((s) => s.length).join(" / ")} mm` : p.sizes.map((s) => s.label).join(" / ");

export default function ProductCard({ product: p }: { product: Product }) {
  const sizes = "(max-width:900px) 50vw, 300px";
  return (
    <Link href={`/products/${p.slug}`} className="card">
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
        <p>{p.meaning} · {sizeText(p)}</p>
        <ul className="dots" aria-label="Finishes">
          {p.finishes.map((f) => (
            <li key={f} style={{ background: finishes[f].swatch }} title={finishes[f].name}>
              <span className="sr-only">{finishes[f].name}</span>
            </li>
          ))}
        </ul>
      </div>
    </Link>
  );
}
