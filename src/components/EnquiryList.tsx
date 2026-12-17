"use client";
import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import { finishes, getProduct } from "@/data/products";
import { site, waLink } from "@/data/site";
import { useEnquiry } from "@/lib/enquiry";

export default function EnquiryList() {
  const { lines, ready, setQty, remove, clear } = useEnquiry();
  const [name, setName] = useState("");
  const [city, setCity] = useState("");
  const [note, setNote] = useState("");
  const [status, setStatus] = useState("");

  if (!ready) return <p>Loading your list…</p>;
  if (!lines.length)
    return (
      <div className="empty">
        <p>Your enquiry list is empty. Add designs with their size and finish, then send everything in one message.</p>
        <Link href="/products" className="btn">Browse the collection</Link>
      </div>
    );

  const details = [name && `Name: ${name}`, city && `City: ${city}`, note && `Note: ${note}`].filter(Boolean);
  const message = [
    "Hello Prime Technocast, please share price and availability for:",
    "",
    ...lines.map((l, i) => `${i + 1}. ${getProduct(l.slug)!.name} – ${l.size} – ${finishes[l.finish].name} × ${l.qty}`),
    ...(details.length ? ["", ...details] : []),
  ].join("\n");

  const copy = async () => {
    try { await navigator.clipboard.writeText(message); setStatus("Copied."); }
    catch { setStatus("Could not copy. Select the message above and copy it."); }
  };

  return (
    <div className="enquiry">
      <div>
        <ul className="lines">
          {lines.map((l, i) => {
            const p = getProduct(l.slug)!;
            return (
              <li key={`${l.slug}-${l.size}-${l.finish}`}>
                <div className="line-img"><Image src={p.photos[0].src} alt="" fill sizes="80px" /></div>
                <div>
                  <Link href={`/products/${p.slug}`}><strong>{p.name}</strong></Link>
                  <p>{l.size} · {finishes[l.finish].name}</p>
                </div>
                <label className="qty">Qty
                  <input type="number" min={1} max={9999} value={l.qty} onChange={(e) => setQty(i, +e.target.value)} />
                </label>
                <button type="button" className="text-btn" onClick={() => remove(i)} aria-label={`Remove ${p.name}`}>Remove</button>
              </li>
            );
          })}
        </ul>
        <button type="button" className="text-btn" onClick={clear}>Clear list</button>
      </div>

      <form onSubmit={(e) => e.preventDefault()}>
        <label>Your name<input value={name} onChange={(e) => setName(e.target.value)} autoComplete="name" /></label>
        <label>City<input value={city} onChange={(e) => setCity(e.target.value)} autoComplete="address-level2" /></label>
        <label>Note<textarea rows={3} value={note} onChange={(e) => setNote(e.target.value)} /></label>
        <label>Message preview<textarea rows={8} readOnly value={message} /></label>
        <a className="btn" href={waLink(message)} target="_blank" rel="noopener noreferrer">Send on WhatsApp</a>
        <button type="button" className="btn ghost" onClick={copy}>Copy message</button>
        <p role="status">{status}</p>
        <p className="hint">Or call {site.contact} on <a href={`tel:${site.phone}`}>{site.phoneDisplay}</a>. Your list is kept in this browser only.</p>
      </form>
    </div>
  );
}
