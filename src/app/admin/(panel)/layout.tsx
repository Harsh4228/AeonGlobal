import Link from "next/link";
import { connection } from "next/server";
import { requireAdmin } from "@/lib/auth";
import { getEnquiries } from "@/lib/data";
import { logout } from "../actions";

export default async function PanelLayout({ children }: { children: React.ReactNode }) {
  await connection();
  await requireAdmin();
  const fresh = (await getEnquiries()).filter((e) => e.status === "new").length;
  return (
    <div className="a-shell">
      <nav className="a-nav" aria-label="Admin">
        <strong>Admin</strong>
        <Link href="/admin">Dashboard</Link>
        <Link href="/admin/products">Products</Link>
        <Link href="/admin/categories">Categories</Link>
        <Link href="/admin/colours">Colours</Link>
        <Link href="/admin/enquiries">Enquiries{fresh > 0 && <b>{fresh}</b>}</Link>
        <Link href="/admin/settings">Settings</Link>
        <a href="/" target="_blank">View website ↗</a>
        <form action={logout}><button className="a-link">Sign out</button></form>
      </nav>
      <main className="a-main">{children}</main>
    </div>
  );
}
