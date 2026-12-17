import type { Metadata } from "next";
import { Suspense } from "react";
import Catalogue from "@/components/Catalogue";
import ProductCard from "@/components/ProductCard";
import { products } from "@/data/products";

export const metadata: Metadata = {
  title: "Collection",
  description: "All Prime Technocast aluminium glass door handles. Browse by design family, with sizes and weights.",
  alternates: { canonical: "/products" },
};

export default function ProductsPage() {
  return (
    <div className="wrap section">
      <h1>Collection</h1>
      <p className="lead">Aluminium glass door handles, with every catalogue size and weight.</p>
      {/* The fallback keeps every product in the server-rendered HTML for search engines. */}
      <Suspense fallback={<div className="grid">{products.map((p) => <ProductCard key={p.slug} product={p} />)}</div>}>
        <Catalogue />
      </Suspense>
    </div>
  );
}
