import Link from "next/link";
import Icon from "@/components/Icon";
import { hasRecoveryCode, requireAdmin } from "@/lib/auth";
import { getCategories, getEnquiries, getProducts } from "@/lib/data";
import { cloudinary } from "@/lib/media";

export default async function Dashboard() {
  await requireAdmin();
  const [products, categories, enquiries] = await Promise.all([getProducts(), getCategories(), getEnquiries()]);
  const top = [...products].sort((a, b) => b.views - a.views).slice(0, 5);
  const noPhoto = products.filter((p) => !p.photos.length);
  const stats = [
    ["Products", products.length, "/admin/products", "box"],
    ["Categories", categories.length, "/admin/categories", "folder"],
    ["Enquiries", enquiries.length, "/admin/enquiries", "inbox"],
    ["New enquiries", enquiries.filter((e) => e.status === "new").length, "/admin/enquiries?status=new", "chat"],
  ] as const;
  return (
    <>
      <div className="a-head"><h1>Dashboard</h1><Link className="a-btn" href="/admin/products/new">+ Add product</Link></div>
      <div className="a-stats">{stats.map(([label, n, href, icon]) => <Link key={label} href={href} className="a-card"><span className="a-badge"><Icon name={icon} /></span><b>{n}</b>{label}</Link>)}</div>
      {!(await hasRecoveryCode()) && <p className="a-note">You have no recovery code. <Link href="/admin/settings#recovery">Create one now</Link>, so you can reset a forgotten password.</p>}
      {!cloudinary() && <p className="a-note">Cloudinary is not set up, so photos you upload are saved on this computer. Add your Cloudinary keys to <code>.env.local</code> before putting the site online.</p>}
      {noPhoto.length > 0 && <p className="a-note">Without a photo: {noPhoto.map((p) => <Link key={p.id} href={`/admin/products/${p.id}`}>{p.name} </Link>)}</p>}
      <div className="a-cols">
        <section className="a-card">
          <h2>Latest enquiries</h2>
          {enquiries.slice(0, 5).map((e) => <p key={e.id}><strong>{e.name}</strong> · {e.city || "—"} · {e.items.length} item(s) · {e.status}</p>)}
          {!enquiries.length && <p className="a-hint">None yet.</p>}
        </section>
        <section className="a-card">
          <h2>Most viewed</h2>
          {top.map((p) => <p key={p.id}><Link href={`/admin/products/${p.id}`}>{p.name}</Link> · {p.views} views</p>)}
        </section>
      </div>
    </>
  );
}
