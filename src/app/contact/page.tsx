import type { Metadata } from "next";
import { site, waLink } from "@/data/site";

export const metadata: Metadata = { title: "Contact", alternates: { canonical: "/contact" } };

export default function ContactPage() {
  return (
    <div className="wrap section narrow">
      <h1>Contact</h1>
      <p className="lead">For prices, availability, bulk supply or dealership, speak to {site.contact}.</p>
      <p className="big"><a href={`tel:${site.phone}`}>{site.phoneDisplay}</a></p>
      <div className="actions">
        <a className="btn" href={waLink("Hello Parthiv ji, I have an enquiry about your door handles.")} target="_blank" rel="noopener noreferrer">Message on WhatsApp</a>
        <a className="btn ghost" href={`tel:${site.phone}`}>Call now</a>
        <a className="btn ghost" href={site.catalogue} download>Download catalogue</a>
      </div>
      <table>
        <caption>Business details</caption>
        <tbody>
          <tr><th scope="row">Business</th><td>{site.name}</td></tr>
          <tr><th scope="row">Legal name (GST)</th><td>{site.legalName}</td></tr>
          <tr><th scope="row">GSTIN</th><td>{site.gstin}</td></tr>
          <tr><th scope="row">Since</th><td>{site.since}</td></tr>
          <tr>
            <th scope="row">Address</th>
            <td>
              {site.address}<br />
              <a href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(site.address)}`} target="_blank" rel="noopener noreferrer">Open in Google Maps</a>
            </td>
          </tr>
        </tbody>
      </table>
    </div>
  );
}
