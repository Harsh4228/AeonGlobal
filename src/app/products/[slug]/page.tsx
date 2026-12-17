import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import ProductCard from "@/components/ProductCard";
import ProductDetail from "@/components/ProductDetail";
import { getProduct, products } from "@/data/products";
import { site } from "@/data/site";

type Props = { params: Promise<{ slug: string }> };

export const dynamicParams = false;
export const generateStaticParams = () => products.map((p) => ({ slug: p.slug }));

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const p = getProduct((await params).slug);
  if (!p) return {};
  return {
    title: `${p.name} glass door handle`,
    description: `${p.summary} Sizes: ${p.sizes.map((s) => s.label).join(", ")}.`,
    alternates: { canonical: `/products/${p.slug}` },
    openGraph: { images: [new URL(p.photos[0].src, site.url).href] },
  };
}

export default async function ProductPage({ params }: Props) {
  const p = getProduct((await params).slug);
  if (!p) notFound();
  const related = [...products.filter((x) => x.family === p.family), ...products.filter((x) => x.family !== p.family)]
    .filter((x) => x.slug !== p.slug).slice(0, 4);
  const jsonLd = {
    "@context": "https://schema.org", "@type": "Product", name: `${p.name} glass door handle`,
    description: p.summary, material: "Aluminium", brand: { "@type": "Brand", name: site.name },
    image: p.photos.map((ph) => new URL(ph.src, site.url).href),
  };
  return (
    <div className="wrap section">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c") }} />
      <p className="crumbs"><Link href="/products">Collection</Link> / {p.name}</p>
      <ProductDetail key={p.slug} product={p} />
      <h2 className="related">You may also like</h2>
      <div className="grid">{related.map((x) => <ProductCard key={x.slug} product={x} />)}</div>
    </div>
  );
}
