import Link from "next/link";
import { notFound } from "next/navigation";
import ProductForm from "@/components/admin/ProductForm";
import { requireAdmin } from "@/lib/auth";
import { getCategories, getColours, getProducts } from "@/lib/data";

export default async function EditProduct({ params, searchParams }: { params: Promise<{ id: string }>; searchParams: Promise<{ created?: string }> }) {
  await requireAdmin();
  const { id } = await params;
  const [products, categories, colours] = await Promise.all([getProducts(), getCategories(), getColours()]);
  const product = products.find((p) => String(p.id) === id);
  if (id !== "new" && !product) notFound();
  return (
    <>
      <p className="a-hint"><Link href="/admin/products">← All products</Link></p>
      <div className="a-head">
        <h1>{product ? product.name : "New product"}</h1>
        {product?.visible && <a className="a-btn ghost" href={`/products/${product.slug}`} target="_blank">View ↗</a>}
      </div>
      {(await searchParams).created && <p className="a-note">Product added.</p>}
      <ProductForm key={product?.id ?? "new"} product={product} categories={categories} colours={colours} nextSort={Math.max(0, ...products.map((p) => p.sort)) + 1} />
    </>
  );
}
