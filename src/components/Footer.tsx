import Link from "next/link";
import { site, waLink } from "@/data/site";

export default function Footer() {
  return (
    <footer className="footer">
      <div className="wrap footer-grid">
        <div>
          <p className="logo">Prime <span>Technocast</span></p>
          <p>Cast aluminium pull handles for glass doors. Since {site.since}.</p>
          <address>{site.address}</address>
        </div>
        <div>
          <h2>Explore</h2>
          <Link href="/products">Collection</Link>
          <Link href="/finishes">Finishes</Link>
          <a href={site.catalogue} download>Download catalogue (PDF)</a>
        </div>
        <div>
          <h2>Talk to us</h2>
          <p>{site.contact}</p>
          <a href={`tel:${site.phone}`}>{site.phoneDisplay}</a>
          <a href={waLink("Hello Prime Technocast, I would like to know more about your door handles.")} target="_blank" rel="noopener noreferrer">WhatsApp</a>
        </div>
      </div>
      <p className="wrap fine">© {new Date().getFullYear()} {site.name} · GSTIN {site.gstin}</p>
    </footer>
  );
}
