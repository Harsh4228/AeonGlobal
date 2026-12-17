"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEnquiry } from "@/lib/enquiry";

const nav = [["/products", "Collection"], ["/finishes", "Finishes"], ["/contact", "Contact"]];

export default function Header() {
  const path = usePathname();
  const { lines } = useEnquiry();
  return (
    <header className="header">
      <div className="wrap header-row">
        <Link href="/" className="logo">Prime <span>Technocast</span></Link>
        <nav aria-label="Main">
          {nav.map(([href, label]) => (
            <Link key={href} href={href} aria-current={path.startsWith(href) ? "page" : undefined}>{label}</Link>
          ))}
        </nav>
        <Link href="/enquiry" className="enquiry-link">Enquiry <b>{lines.length}</b></Link>
      </div>
    </header>
  );
}
