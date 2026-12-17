import type { Metadata } from "next";
import CompareView from "@/components/CompareView";

export const metadata: Metadata = { title: "Compare", robots: { index: false } };

export default function ComparePage() {
  return <div className="wrap section"><h1>Compare designs</h1><CompareView /></div>;
}
