import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import ProductCard from "@/components/ProductCard";
import ProductDetail from "@/components/ProductDetail";
import { getCatalog, getSettings } from "@/lib/data";
import { siteUrl } from "@/lib/util";

type Props = { params: Promise<{ slug: string }> };
const find = async (params: Props["params"]) => {
  const slug = (await params).slug;
  const { products } = await getCatalog();
  return { products, p: products.find((x) => x.slug === slug) };
};

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { p } = await find(params);
  if (!p) return {};
  return {
    title: p.name,
    description: `${p.summary} Sizes: ${p.sizes.map((s) => s.label).join(", ")}.`,
    alternates: { canonical: `/products/${p.slug}` },
    openGraph: { images: p.photos.slice(0, 1).map((ph) => ph.src) },
  };
}

export default async function ProductPage({ params }: Props) {
  const { p, products } = await find(params);
  if (!p) notFound();
  const { businessName } = await getSettings();
  const related = [...products.filter((x) => x.categoryId === p.categoryId), ...products.filter((x) => x.categoryId !== p.categoryId)]
    .filter((x) => x.id !== p.id).slice(0, 4);
  const jsonLd = {
    "@context": "https://schema.org", "@type": "Product", name: p.name, description: p.summary, material: p.material,
    brand: { "@type": "Brand", name: businessName }, image: p.photos.map((ph) => new URL(ph.src, siteUrl()).href),
  };
  return (
    <div className="wrap section">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c") }} />
      <p className="crumbs"><Link href="/products">Collection</Link> / {p.name}</p>
      <ProductDetail key={p.id} product={p} />
      {related.length > 0 && (
        <>
          <h2 className="related">You may also like</h2>
          <div className="grid">{related.map((x) => <ProductCard key={x.id} product={x} />)}</div>
        </>
      )}
    </div>
  );
}
