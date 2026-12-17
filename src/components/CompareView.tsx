"use client";
import Image from "next/image";
import Link from "next/link";
import { useShop } from "@/lib/shop";
import type { Product } from "@/lib/types";
import { categoryPath } from "@/lib/util";

export default function CompareView() {
  const { compare, products, categories, colours, toggleCompare, ready } = useShop();
  if (!ready) return <p>Loading…</p>;
  const list = compare.map((s) => products.find((p) => p.slug === s)!);
  if (!list.length)
    return <div className="empty"><p>Tick “Compare” on up to four designs to see them side by side.</p><Link href="/products" className="btn">Browse the collection</Link></div>;
  const rows: [string, (p: Product) => React.ReactNode][] = [
    ["Range", (p) => categoryPath(categories, p.categoryId)],
    ["Material", (p) => p.material || "—"],
    ["Sizes", (p) => p.sizes.map((s) => <div key={s.label}>{[s.label, s.weight && `${s.weight} g`, s.price].filter(Boolean).join(" · ")}</div>)],
    ["Colours", (p) => colours.filter((c) => p.colours.includes(c.id)).map((c) => c.name).join(", ") || "—"],
  ];
  return (
    <div className="scroll-x">
      <table className="compare">
        <thead>
          <tr>
            <td />
            {list.map((p) => (
              <th key={p.id} scope="col">
                <div className="compare-img">{p.photos[0] && <Image src={p.photos[0].src} alt={p.photos[0].alt} fill sizes="220px" />}</div>
                <Link href={`/products/${p.slug}`}>{p.name}</Link>
                <button type="button" className="text-btn" onClick={() => toggleCompare(p.slug)}>Remove</button>
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map(([label, value]) => <tr key={label}><th scope="row">{label}</th>{list.map((p) => <td key={p.id}>{value(p)}</td>)}</tr>)}
        </tbody>
      </table>
    </div>
  );
}
