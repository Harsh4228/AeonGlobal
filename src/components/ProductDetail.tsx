"use client";
import Image from "next/image";
import Link from "next/link";
import { useEffect, useState } from "react";
import { countView } from "@/app/(site)/actions";
import { useShop } from "@/lib/shop";
import type { Product } from "@/lib/types";
import { categoryPath, swatch, waLink } from "@/lib/util";
import ProductCard from "./ProductCard";

const DOOR_MM = 2100;

export default function ProductDetail({ product: p }: { product: Product }) {
  const { add, seen, ready, recent, products, categories, colours, compare, toggleCompare, settings } = useShop();
  const own = colours.filter((c) => p.colours.includes(c.id));
  const [photo, setPhoto] = useState(0);
  const [zoom, setZoom] = useState(false);
  const [sizeIndex, setSizeIndex] = useState(0);
  const [colourId, setColourId] = useState(own[0]?.id ?? 0);
  const [qty, setQty] = useState(1);
  const [added, setAdded] = useState(false);
  const [shared, setShared] = useState("");

  useEffect(() => {
    if (!ready) return;
    seen(p.slug);
    // Count each visitor once per browser session.
    if (!sessionStorage.getItem(`pt-viewed-${p.slug}`)) {
      sessionStorage.setItem(`pt-viewed-${p.slug}`, "1");
      countView(p.slug);
    }
  }, [ready, p.slug]); // eslint-disable-line react-hooks/exhaustive-deps

  const size = p.sizes[sizeIndex] ?? p.sizes[0];
  const current = p.photos[photo] ?? p.photos[0];
  const colour = own.find((c) => c.id === colourId);
  const message = `Hello ${settings.businessName}, please share price and availability for ${p.name}, ${size.label}${colour ? `, ${colour.name}` : ""}, quantity ${qty || 1}.`;
  const viewed = recent.filter((s) => s !== p.slug).map((s) => products.find((x) => x.slug === s)!).slice(0, 4);

  const pick = (id: number) => {
    setColourId(id);
    setAdded(false);
    const match = p.photos.findIndex((ph) => ph.colour === id);
    if (match >= 0) { setPhoto(match); setZoom(false); }
  };
  const share = async () => {
    const data = { title: `${p.name} | ${settings.businessName}`, url: window.location.href };
    try {
      if (navigator.share) await navigator.share(data);
      else { await navigator.clipboard.writeText(data.url); setShared("Link copied."); }
    } catch {}
  };

  return (
    <>
      <div className="detail">
        <div>
          {current ? (
            <button
              type="button" className={`stage${zoom ? " zoomed" : ""}`} aria-pressed={zoom} aria-label={`Zoom: ${current.alt}`}
              onClick={() => setZoom(!zoom)}
              onPointerMove={(e) => {
                const r = e.currentTarget.getBoundingClientRect();
                e.currentTarget.style.setProperty("--x", `${((e.clientX - r.left) / r.width) * 100}%`);
                e.currentTarget.style.setProperty("--y", `${((e.clientY - r.top) / r.height) * 100}%`);
              }}
            >
              <Image key={current.src} src={current.src} alt={current.alt} fill sizes="(max-width:900px) 100vw, 600px" priority />
            </button>
          ) : <div className="stage" />}
          {p.photos.length > 1 && (
            <div className="thumbs">
              {p.photos.map((ph, i) => (
                <button key={ph.src} type="button" aria-pressed={i === photo} aria-label={ph.alt} onClick={() => { setPhoto(i); setZoom(false); }}>
                  <Image src={ph.src} alt="" fill sizes="80px" />
                </button>
              ))}
            </div>
          )}
        </div>

        <div>
          <p className="eyebrow">{categoryPath(categories, p.categoryId)}</p>
          <h1>{p.name}</h1>
          <p className="meaning">{p.meaning}</p>
          <p className="lead">{p.summary}</p>
          <p className="price">{size.price || "Ask for price"}</p>

          <fieldset>
            <legend>{p.sizes.every((s) => s.label === `${s.weight} g`) ? "Weight" : "Size"}</legend>
            <div className="chips">
              {p.sizes.map((s, i) => (
                <button key={s.label} type="button" aria-pressed={i === sizeIndex} onClick={() => { setSizeIndex(i); setAdded(false); }}>
                  {s.label} {s.weight && s.label !== `${s.weight} g` && <small>{s.weight} g</small>}
                </button>
              ))}
            </div>
          </fieldset>

          {own.length > 0 && (
            <fieldset>
              <legend>Colour: <strong>{colour?.name}</strong></legend>
              <div className="swatches">
                {own.map((c) => <button key={c.id} type="button" aria-pressed={c.id === colourId} aria-label={c.name} title={c.name} style={{ background: swatch(c) }} onClick={() => pick(c.id)} />)}
              </div>
              <p className="hint">Photos may show a different colour from the one you choose.</p>
            </fieldset>
          )}

          <div className="actions">
            <label className="qty">Qty
              <input type="number" min={1} max={9999} value={qty || ""} onChange={(e) => { setQty(Math.min(9999, Math.max(0, Math.floor(+e.target.value)))); setAdded(false); }} onBlur={() => setQty((n) => n || 1)} />
            </label>
            <button type="button" className="btn" onClick={() => { add({ slug: p.slug, size: size.label, colour: colourId, qty: qty || 1 }); setAdded(true); }}>Add to enquiry</button>
            <a className="btn ghost" href={waLink(settings.whatsapp, message)} target="_blank" rel="noopener noreferrer">Ask on WhatsApp</a>
          </div>
          <p role="status" className="added">{added && <>Added. <Link href="/enquiry">Review your enquiry</Link></>}</p>
          <p>
            <button type="button" className="text-btn" onClick={share}>Share</button>{" · "}
            <button type="button" className="text-btn" onClick={() => toggleCompare(p.slug)}>{compare.includes(p.slug) ? "Remove from compare" : "Add to compare"}</button>{" "}
            <span role="status" className="hint">{shared}</span>
          </p>

          <table>
            <caption>Specification</caption>
            <tbody>
              {p.material && <tr><th scope="row">Material</th><td>{p.material}</td></tr>}
              {p.sizes.map((s) => <tr key={s.label}><th scope="row">{s.label}</th><td>{[s.weight && `${s.weight} g`, s.price].filter(Boolean).join(" · ") || "—"}</td></tr>)}
            </tbody>
          </table>

          {size.length && size.length < DOOR_MM && (
            <figure className="scale">
              <div className="door" aria-hidden="true"><i style={{ height: `${(size.length / DOOR_MM) * 100}%` }} /></div>
              <figcaption><strong>To scale:</strong> a {size.length} mm handle on a {DOOR_MM} mm high door.</figcaption>
            </figure>
          )}
        </div>
      </div>
      {viewed.length > 0 && (
        <>
          <h2 className="related">Recently viewed</h2>
          <div className="grid">{viewed.map((x) => <ProductCard key={x.id} product={x} />)}</div>
        </>
      )}
    </>
  );
}
