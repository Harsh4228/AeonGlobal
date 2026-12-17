import Link from "next/link";
import { ConfirmButton } from "@/components/admin/Forms";
import { requireAdmin } from "@/lib/auth";
import { getCategories, getProducts } from "@/lib/data";
import { categoryPath } from "@/lib/util";
import { productAction } from "../../actions";

export default async function Products({ searchParams }: { searchParams: Promise<{ q?: string }> }) {
  await requireAdmin();
  const q = String((await searchParams).q ?? "").toLowerCase();
  const [products, categories] = await Promise.all([getProducts(), getCategories()]);
  const list = products.filter((p) => `${p.name} ${categoryPath(categories, p.categoryId)}`.toLowerCase().includes(q));
  return (
    <>
      <div className="a-head"><h1>Products</h1><Link className="a-btn" href="/admin/products/new">+ Add product</Link></div>
      <form className="a-row" role="search"><input name="q" defaultValue={q} placeholder="Search name or category" aria-label="Search products" /><button className="a-btn ghost">Search</button></form>
      <ul className="a-list">
        {list.map((p) => (
          <li key={p.id} className="a-card">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            {p.photos[0] ? <img src={p.photos[0].src} alt="" /> : <span className="a-noimg">No photo</span>}
            <div>
              <Link href={`/admin/products/${p.id}`}><strong>{p.name}</strong></Link>
              <p className="a-hint">{categoryPath(categories, p.categoryId)} · {p.sizes.map((s) => s.label).join(", ")} · {p.views} views</p>
            </div>
            <form action={productAction} className="a-row">
              <input type="hidden" name="id" value={p.id} />
              <button name="do" value="visible" className="a-btn small ghost">{p.visible ? "Shown ✓" : "Hidden"}</button>
              <button name="do" value="featured" className="a-btn small ghost">{p.featured ? "★ Featured" : "☆ Feature"}</button>
              <button name="do" value="duplicate" className="a-btn small ghost">Duplicate</button>
              <ConfirmButton name="do" value="delete" message={`Delete ${p.name}? This cannot be undone.`}>Delete</ConfirmButton>
            </form>
          </li>
        ))}
      </ul>
      {!list.length && <p>No products found.</p>}
    </>
  );
}
