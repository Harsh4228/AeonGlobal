"use client";
import { createContext, useContext, useEffect, useState } from "react";
import type { Category, Colour, Line, Product, Settings } from "./types";

type Data = { products: Product[]; categories: Category[]; colours: Colour[]; settings: Settings };
type Ctx = Data & {
  lines: Line[]; compare: string[]; recent: string[]; ready: boolean;
  add: (l: Line) => void; setQty: (i: number, qty: number) => void; remove: (i: number) => void; clear: () => void;
  toggleCompare: (slug: string) => void; seen: (slug: string) => void;
};

const Context = createContext<Ctx | null>(null);
const clamp = (n: number) => Math.min(9999, Math.max(1, Math.floor(n) || 1));
const read = (key: string): unknown[] => {
  try {
    const value = JSON.parse(localStorage.getItem(key) ?? "[]");
    return Array.isArray(value) ? value : [];
  } catch {
    return [];
  }
};
const write = (key: string, value: unknown) => {
  try { localStorage.setItem(key, JSON.stringify(value)); } catch {}
};

export function ShopProvider({ children, ...data }: Data & { children: React.ReactNode }) {
  const [state, setState] = useState<{ lines: Line[]; compare: string[]; recent: string[] }>({ lines: [], compare: [], recent: [] });
  const [ready, setReady] = useState(false);

  useEffect(() => {
    const load = () => {
      setState({ lines: read("pt-lines") as Line[], compare: read("pt-compare") as string[], recent: read("pt-recent") as string[] });
      setReady(true);
    };
    load();
    window.addEventListener("storage", load);
    return () => window.removeEventListener("storage", load);
  }, []);

  const set = <K extends keyof typeof state>(key: K, fn: (prev: (typeof state)[K]) => (typeof state)[K]) =>
    setState((s) => {
      const value = fn(s[key]);
      write(`pt-${key}`, value);
      return { ...s, [key]: value };
    });

  // Saved entries may point to products that were since changed or removed, so filter on every render.
  const known = (slug: string) => data.products.some((p) => p.slug === slug);
  const lines = state.lines.filter((l) => data.products.find((p) => p.slug === l?.slug)?.sizes.some((s) => s.label === l.size));
  const same = (a: Line, b: Line) => a.slug === b.slug && a.size === b.size && a.colour === b.colour;

  const value: Ctx = {
    ...data, ready, lines,
    compare: state.compare.filter(known),
    recent: state.recent.filter(known),
    add: (l) => set("lines", (prev) => prev.some((p) => same(p, l))
      ? prev.map((p) => (same(p, l) ? { ...p, qty: clamp(p.qty + l.qty) } : p))
      : [...prev, { ...l, qty: clamp(l.qty) }]),
    setQty: (i, qty) => set("lines", (prev) => prev.map((p) => (same(p, lines[i]) ? { ...p, qty: clamp(qty) } : p))),
    remove: (i) => set("lines", (prev) => prev.filter((p) => !same(p, lines[i]))),
    clear: () => set("lines", () => []),
    toggleCompare: (slug) => set("compare", (prev) => prev.includes(slug) ? prev.filter((s) => s !== slug) : [...prev.filter(known), slug].slice(-4)),
    seen: (slug) => set("recent", (prev) => [slug, ...prev.filter((s) => s !== slug)].slice(0, 5)),
  };
  return <Context.Provider value={value}>{children}</Context.Provider>;
}

export function useShop() {
  const ctx = useContext(Context);
  if (!ctx) throw new Error("useShop must be used inside ShopProvider");
  return ctx;
}
