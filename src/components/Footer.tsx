import Link from "next/link";
import type { Category, Settings } from "@/lib/types";
import { formatPhone, waLink } from "@/lib/util";

export default function Footer({ settings: s, categories }: { settings: Settings; categories: Category[] }) {
  return (
    <footer className="footer">
      <div className="wrap footer-grid">
        <div>
          <p className="logo">{s.businessName}</p>
          {s.since && <p>Since {s.since}.</p>}
          <address>{s.address}</address>
        </div>
        <div>
          <h2>Explore</h2>
          {categories.filter((c) => !c.parentId).map((c) => <Link key={c.id} href={`/products?category=${c.slug}`}>{c.name}</Link>)}
          <Link href="/finishes">Colours</Link>
          <Link href="/catalogue">Catalogue (save as PDF)</Link>
        </div>
        <div>
          <h2>Talk to us</h2>
          <p>{s.contact}</p>
          <a href={`tel:${s.phone}`}>{formatPhone(s)}</a>
          <a href={waLink(s.whatsapp, `Hello ${s.businessName}, I would like to know more about your products.`)} target="_blank" rel="noopener noreferrer">WhatsApp</a>
          {s.phone2 && <a href={`tel:${s.phone2}`}>{s.contact2} {formatPhone({ phone: s.phone2 })}</a>}
          {s.email && <a href={`mailto:${s.email}`}>{s.email}</a>}
        </div>
      </div>
      <p className="wrap fine">© {new Date().getFullYear()} {s.businessName}{s.gstin && ` · GSTIN ${s.gstin}`}</p>
    </footer>
  );
}
