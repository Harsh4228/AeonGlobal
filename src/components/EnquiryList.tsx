"use client";
import Image from "next/image";
import Link from "next/link";
import { useState, useTransition } from "react";
import { sendEnquiry, type SendState } from "@/app/(site)/actions";
import { useShop } from "@/lib/shop";
import { formatPhone, waLink } from "@/lib/util";

export default function EnquiryList() {
  const { lines, ready, setQty, remove, clear, products, colours, settings } = useShop();
  const [form, setForm] = useState({ name: "", phone: "", city: "", note: "", website: "" });
  const [state, setState] = useState<SendState>({});
  const [pending, start] = useTransition();
  const [sentMessage, setSentMessage] = useState("");

  const field = (key: keyof typeof form) => ({ value: form[key], onChange: (e: { target: { value: string } }) => setForm({ ...form, [key]: e.target.value }) });
  const colourName = (id: number) => colours.find((c) => c.id === id)?.name ?? "Any colour";
  const message = [
    `Hello ${settings.businessName}, please share price and availability for:`,
    "",
    ...lines.map((l, i) => `${i + 1}. ${products.find((p) => p.slug === l.slug)!.name} – ${l.size} – ${colourName(l.colour)} × ${l.qty}`),
    ...[form.name && `Name: ${form.name}`, form.city && `City: ${form.city}`, form.note && `Note: ${form.note}`].filter(Boolean),
  ].join("\n");

  if (!ready) return <p>Loading your list…</p>;
  if (state.ok)
    return (
      <div className="empty" role="status">
        <p><strong>Thank you. Your enquiry has reached us</strong>, and we will contact you.</p>
        <a className="btn" href={waLink(settings.whatsapp, sentMessage)} target="_blank" rel="noopener noreferrer">Also send it on WhatsApp</a>
        <Link href="/products">Back to the collection</Link>
      </div>
    );
  if (!lines.length)
    return (
      <div className="empty">
        <p>Your enquiry list is empty. Add designs with their size and colour, then send everything at once.</p>
        <Link href="/products" className="btn">Browse the collection</Link>
      </div>
    );

  return (
    <div className="enquiry">
      <div>
        <ul className="lines">
          {lines.map((l, i) => {
            const p = products.find((x) => x.slug === l.slug)!;
            return (
              <li key={`${l.slug}-${l.size}-${l.colour}`}>
                <div className="line-img">{p.photos[0] && <Image src={p.photos[0].src} alt="" fill sizes="80px" />}</div>
                <div><Link href={`/products/${p.slug}`}><strong>{p.name}</strong></Link><p>{l.size} · {colourName(l.colour)}</p></div>
                <label className="qty">Qty<input type="number" min={1} max={9999} value={l.qty} onChange={(e) => setQty(i, +e.target.value)} /></label>
                <button type="button" className="text-btn" onClick={() => remove(i)} aria-label={`Remove ${p.name}`}>Remove</button>
              </li>
            );
          })}
        </ul>
        <button type="button" className="text-btn" onClick={clear}>Clear list</button>
      </div>

      <form onSubmit={(e) => {
        e.preventDefault();
        start(async () => {
          const result = await sendEnquiry({ ...form, lines }).catch(() => ({ error: "Could not send. Please use WhatsApp below." }));
          setState(result);
          if ("ok" in result && result.ok) { setSentMessage(message); clear(); }
        });
      }}>
        <label>Your name<input required autoComplete="name" {...field("name")} /></label>
        <label>Phone number<input required type="tel" autoComplete="tel" {...field("phone")} /></label>
        <label>City<input autoComplete="address-level2" {...field("city")} /></label>
        <label>Note<textarea rows={3} {...field("note")} /></label>
        <input className="trap" tabIndex={-1} aria-hidden="true" autoComplete="off" name="website" {...field("website")} />
        <button className="btn" disabled={pending}>{pending ? "Sending…" : "Send enquiry"}</button>
        <p role="alert" className="hint">{state.error}</p>
        <a className="btn ghost" href={waLink(settings.whatsapp, message)} target="_blank" rel="noopener noreferrer">Send on WhatsApp instead</a>
        <p className="hint">“Send enquiry” shares your name, phone number and list with {settings.businessName} so we can reply. Or call {formatPhone(settings)}.</p>
      </form>
    </div>
  );
}
