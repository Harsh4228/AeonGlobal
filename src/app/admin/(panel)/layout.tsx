import { connection } from "next/server";
import Nav from "@/components/admin/Nav";
import Icon from "@/components/Icon";
import { requireAdmin } from "@/lib/auth";
import { getEnquiries, getSettings } from "@/lib/data";
import { logout } from "../actions";

export default async function PanelLayout({ children }: { children: React.ReactNode }) {
  await connection();
  const me = await requireAdmin();
  const [enquiries, { businessName }] = await Promise.all([getEnquiries(), getSettings()]);
  const fresh = enquiries.filter((e) => e.status === "new").length;
  return (
    <div className="a-shell">
      <nav className="a-nav" aria-label="Admin">
        <strong>{businessName}<small>{me.username}</small></strong>
        <Nav fresh={fresh} />
        <span className="a-spacer" />
        <a href="/" target="_blank"><Icon name="external" size={18} />View website</a>
        <form action={logout}><button><Icon name="logout" size={18} />Sign out</button></form>
      </nav>
      <main className="a-main">{children}</main>
    </div>
  );
}
