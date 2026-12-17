"use client";
import { useSearchParams } from "next/navigation";
import { families, finishes, products, type FinishId } from "@/data/products";
import ProductCard from "./ProductCard";

const sorts = { no: "Catalogue order", name: "Name A–Z", light: "Lightest first", heavy: "Heaviest first" };

// Stays hidden while every design offers every colour, and returns once they differ.
const finishVaries = products.some((p) => p.finishes.length < Object.keys(finishes).length);

export default function Catalogue() {
  const params = useSearchParams();
  const family = params.get("family") ?? "";
  const finish = params.get("finish") ?? "";
  const q = params.get("q") ?? "";
  const sort = params.get("sort") ?? "no";

  // history.replaceState keeps the URL shareable and updates useSearchParams without a navigation.
  const set = (key: string, value: string) => {
    const next = new URLSearchParams(window.location.search);
    if (value) next.set(key, value); else next.delete(key);
    const qs = next.toString();
    window.history.replaceState(null, "", qs ? `?${qs}` : window.location.pathname);
  };

  const needle = q.trim().toLowerCase();
  const list = products
    .filter((p) => !family || p.family === family)
    .filter((p) => !finish || p.finishes.includes(finish as FinishId))
    .filter((p) => !needle || `${p.name} ${p.meaning} ${p.summary}`.toLowerCase().includes(needle))
    .sort((a, b) => {
      if (sort === "name") return a.name.localeCompare(b.name);
      if (sort === "light") return Math.min(...a.sizes.map((s) => s.weight)) - Math.min(...b.sizes.map((s) => s.weight));
      if (sort === "heavy") return Math.max(...b.sizes.map((s) => s.weight)) - Math.max(...a.sizes.map((s) => s.weight));
      return a.no - b.no;
    });

  return (
    <>
      <div className="filters">
        <div className="chips" role="group" aria-label="Family">
          {["", ...families].map((f) => (
            <button key={f || "all"} type="button" aria-pressed={family === f} onClick={() => set("family", f)}>
              {f || "All designs"}
            </button>
          ))}
        </div>
        <div className="controls">
          <input type="search" placeholder="Search designs" aria-label="Search designs" value={q} onChange={(e) => set("q", e.target.value)} />
          {finishVaries && (
            <select aria-label="Finish" value={finish} onChange={(e) => set("finish", e.target.value)}>
              <option value="">Any finish</option>
              {Object.entries(finishes).map(([id, f]) => <option key={id} value={id}>{f.name}</option>)}
            </select>
          )}
          <select aria-label="Sort by" value={sort} onChange={(e) => set("sort", e.target.value === "no" ? "" : e.target.value)}>
            {Object.entries(sorts).map(([id, label]) => <option key={id} value={id}>{label}</option>)}
          </select>
        </div>
      </div>
      <p className="count" role="status">{list.length} of {products.length} designs</p>
      {list.length ? (
        <div className="grid">{list.map((p) => <ProductCard key={p.slug} product={p} />)}</div>
      ) : (
        <div className="empty">
          <p>No design matches these filters.</p>
          <button type="button" className="btn" onClick={() => window.history.replaceState(null, "", window.location.pathname)}>Clear filters</button>
        </div>
      )}
    </>
  );
}
