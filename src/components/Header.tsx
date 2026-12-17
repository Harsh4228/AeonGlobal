"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useShop } from "@/lib/shop";

const nav = [["/products", "Collection"], ["/finishes", "Colours"], ["/catalogue", "Catalogue"], ["/contact", "Contact"]];

export default function Header() {
  const path = usePathname();
  const { lines, compare, settings } = useShop();
  const [first, ...rest] = settings.businessName.split(" ");
  return (
    <header className="header">
      {settings.announcement && <p className="announce">{settings.announcement}</p>}
      <div className="wrap header-row">
        <Link href="/" className="logo">{first} <span>{rest.join(" ")}</span></Link>
        <nav aria-label="Main">
          {nav.map(([href, label]) => <Link key={href} href={href} aria-current={path.startsWith(href) ? "page" : undefined}>{label}</Link>)}
          {compare.length > 0 && <Link href="/compare">Compare ({compare.length})</Link>}
        </nav>
        <Link href="/enquiry" className="enquiry-link">Enquiry <b>{lines.length}</b></Link>
      </div>
    </header>
  );
}
