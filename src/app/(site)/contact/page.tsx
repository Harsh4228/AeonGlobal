import type { Metadata } from "next";
import Link from "next/link";
import { getSettings } from "@/lib/data";
import { formatPhone, waLink } from "@/lib/util";

export const metadata: Metadata = { title: "Contact", alternates: { canonical: "/contact" } };

export default async function ContactPage() {
  const s = await getSettings();
  const rows = [["Business", s.businessName], ["Legal name (GST)", s.legalName], ["GSTIN", s.gstin], ["Since", s.since], ["Email", s.email]];
  return (
    <div className="wrap section narrow">
      <h1>Contact</h1>
      <p className="lead">For prices, availability, bulk supply or dealership, speak to {s.contact}.</p>
      <p className="big"><a href={`tel:${s.phone}`}>{formatPhone(s)}</a></p>
      {s.phone2 && <p>{s.contact2}: <a href={`tel:${s.phone2}`}>{formatPhone({ phone: s.phone2 })}</a></p>}
      <div className="actions">
        <a className="btn" href={waLink(s.whatsapp, `Hello ${s.contact}, I have an enquiry.`)} target="_blank" rel="noopener noreferrer">Message on WhatsApp</a>
        <a className="btn ghost" href={`tel:${s.phone}`}>Call now</a>
        <Link className="btn ghost" href="/catalogue">Get the catalogue</Link>
      </div>
      <table>
        <caption>Business details</caption>
        <tbody>
          {rows.filter(([, v]) => v).map(([k, v]) => <tr key={k}><th scope="row">{k}</th><td>{v}</td></tr>)}
          {s.address && <tr><th scope="row">Address</th><td>{s.address}<br /><a href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(s.address)}`} target="_blank" rel="noopener noreferrer">Open in Google Maps</a></td></tr>}
        </tbody>
      </table>
    </div>
  );
}
