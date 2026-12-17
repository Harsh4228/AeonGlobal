import type { Metadata } from "next";
import { Suspense } from "react";
import Catalogue from "@/components/Catalogue";

export const metadata: Metadata = { title: "Collection", alternates: { canonical: "/products" } };

export default function ProductsPage() {
  return (
    <div className="wrap section">
      <h1>Collection</h1>
      <p className="lead">Every design, with its sizes, weights and colours.</p>
      <Suspense><Catalogue /></Suspense>
    </div>
  );
}
