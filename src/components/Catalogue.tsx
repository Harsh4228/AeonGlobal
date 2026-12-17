"use client";
import { useSearchParams } from "next/navigation";
import { useShop } from "@/lib/shop";
import { branchIds } from "@/lib/util";
import ProductCard from "./ProductCard";

const sorts = { "": "Recommended", name: "Name A–Z", popular: "Most viewed", light: "Lightest first", heavy: "Heaviest first" };

export default function Catalogue() {
  const { products, categories, colours } = useShop();
  const params = useSearchParams();
  const slug = params.get("category") ?? "";
  const colour = Number(params.get("colour")) || 0;
  const q = params.get("q") ?? "";
  const sort = params.get("sort") ?? "";

  // history.replaceState keeps the address shareable and updates useSearchParams without a reload.
  const set = (key: string, value: string) => {
    const next = new URLSearchParams(window.location.search);
    if (value) next.set(key, value); else next.delete(key);
    window.history.replaceState(null, "", next.size ? `?${next}` : window.location.pathname);
  };

  const current = categories.find((c) => c.slug === slug);
  const main = current?.parentId ? categories.find((c) => c.id === current.parentId) : current;
  const mains = categories.filter((c) => !c.parentId);
  const subs = categories.filter((c) => c.parentId && (main ? c.parentId === main.id : mains.length === 1));
  const inside = current ? branchIds(categories, current.id) : null;
  const needle = q.trim().toLowerCase();
  const weights = (p: (typeof products)[number]) => p.sizes.map((s) => s.weight ?? 0);

  const list = products
    .filter((p) => !inside || inside.includes(p.categoryId))
    .filter((p) => !colour || p.colours.includes(colour))
    .filter((p) => !needle || `${p.name} ${p.meaning} ${p.summary}`.toLowerCase().includes(needle))
    .sort((a, b) => {
      if (sort === "name") return a.name.localeCompare(b.name);
      if (sort === "popular") return b.views - a.views;
      if (sort === "light") return Math.min(...weights(a)) - Math.min(...weights(b));
      if (sort === "heavy") return Math.max(...weights(b)) - Math.max(...weights(a));
      return a.sort - b.sort;
    });

  const chip = (id: string, label: string, pressed: boolean) => (
    <button key={id || "all"} type="button" aria-pressed={pressed} onClick={() => set("category", id)}>{label}</button>
  );

  return (
    <>
      <div className="filters">
        {mains.length > 1 && (
          <div className="chips" role="group" aria-label="Range">
            {chip("", "Everything", !current)}
            {mains.map((c) => chip(c.slug, c.name, main?.id === c.id))}
          </div>
        )}
        {subs.length > 0 && (
          <div className="chips" role="group" aria-label="Design family">
            {chip(main && mains.length > 1 ? main.slug : "", "All designs", !current?.parentId)}
            {subs.map((c) => chip(c.slug, c.name, current?.id === c.id))}
          </div>
        )}
        <div className="controls">
          <input type="search" placeholder="Search designs" aria-label="Search designs" value={q} onChange={(e) => set("q", e.target.value)} />
          <select aria-label="Colour" value={colour || ""} onChange={(e) => set("colour", e.target.value)}>
            <option value="">Any colour</option>
            {colours.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
          </select>
          <select aria-label="Sort by" value={sort} onChange={(e) => set("sort", e.target.value)}>
            {Object.entries(sorts).map(([id, label]) => <option key={id} value={id}>{label}</option>)}
          </select>
        </div>
      </div>
      {main?.description && <p className="hint">{main.description}</p>}
      {main?.pdf && <p><a href={main.pdf} target="_blank" rel="noopener noreferrer">Download the {main.name} PDF</a></p>}
      <p className="count" role="status">{list.length} of {products.length} designs</p>
      {list.length ? (
        <div className="grid">{list.map((p) => <ProductCard key={p.id} product={p} />)}</div>
      ) : (
        <div className="empty">
          <p>No design matches these filters.</p>
          <button type="button" className="btn" onClick={() => window.history.replaceState(null, "", window.location.pathname)}>Clear filters</button>
        </div>
      )}
    </>
  );
}
