"use client";
import { createContext, useContext, useEffect, useState } from "react";
import { finishes, getProduct, type FinishId } from "@/data/products";

export type Line = { slug: string; size: string; finish: FinishId; qty: number };
type Ctx = {
  lines: Line[]; ready: boolean;
  add: (l: Line) => void; setQty: (i: number, qty: number) => void; remove: (i: number) => void; clear: () => void;
};

const KEY = "pt-enquiry-v1";
const Context = createContext<Ctx | null>(null);
const clamp = (n: number) => Math.min(9999, Math.max(1, Math.floor(n) || 1));

// Stored data may be stale or hand-edited, so keep only lines that still match the catalogue.
const isValid = (l: Line) => !!getProduct(l?.slug)?.sizes.some((s) => s.label === l.size) && l.finish in finishes;

export function EnquiryProvider({ children }: { children: React.ReactNode }) {
  const [lines, setLines] = useState<Line[]>([]);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    const read = () => {
      try {
        const data = JSON.parse(localStorage.getItem(KEY) ?? "[]");
        setLines(Array.isArray(data) ? data.filter(isValid).map((l: Line) => ({ ...l, qty: clamp(l.qty) })) : []);
      } catch {
        setLines([]);
      }
      setReady(true);
    };
    read();
    window.addEventListener("storage", read);
    return () => window.removeEventListener("storage", read);
  }, []);

  const update = (fn: (prev: Line[]) => Line[]) =>
    setLines((prev) => {
      const next = fn(prev);
      try { localStorage.setItem(KEY, JSON.stringify(next)); } catch {}
      return next;
    });

  const value: Ctx = {
    lines, ready,
    add: (l) =>
      update((prev) => {
        const i = prev.findIndex((p) => p.slug === l.slug && p.size === l.size && p.finish === l.finish);
        if (i < 0) return [...prev, { ...l, qty: clamp(l.qty) }];
        return prev.map((p, j) => (j === i ? { ...p, qty: clamp(p.qty + l.qty) } : p));
      }),
    setQty: (i, qty) => update((prev) => prev.map((p, j) => (j === i ? { ...p, qty: clamp(qty) } : p))),
    remove: (i) => update((prev) => prev.filter((_, j) => j !== i)),
    clear: () => update(() => []),
  };

  return <Context.Provider value={value}>{children}</Context.Provider>;
}

export function useEnquiry() {
  const ctx = useContext(Context);
  if (!ctx) throw new Error("useEnquiry must be used inside EnquiryProvider");
  return ctx;
}
