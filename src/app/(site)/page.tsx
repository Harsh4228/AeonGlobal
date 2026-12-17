import Image from "next/image";
import Link from "next/link";
import ProductCard from "@/components/ProductCard";
import { getCatalog, getSettings } from "@/lib/data";
import { branchIds, swatch, waLink } from "@/lib/util";

export default async function Home() {
  const [{ products, categories, colours }, s] = await Promise.all([getCatalog(), getSettings()]);
  const featured = products.filter((p) => p.featured);
  const panels = (featured.length ? featured : products).filter((p) => p.photos.length).slice(0, 3);
  const ranges = categories.filter((c) => !c.parentId);
  return (
    <>
      <section className="hero">
        <div className="wrap hero-grid">
          <div>
            <p className="eyebrow">{s.heroEyebrow}</p>
            <h1>{s.heroTitle} <em>{s.heroHighlight}</em></h1>
            <p className="lead">{s.heroText}</p>
            <div className="actions">
              <Link href="/products" className="btn">See the collection</Link>
              <Link href="/catalogue" className="btn ghost">Get the catalogue</Link>
            </div>
          </div>
          <div className="panels">
            {panels.map((p) => (
              <Link key={p.id} href={`/products/${p.slug}`} className="panel">
                <Image src={p.photos[0].src} alt={p.photos[0].alt} fill sizes="(max-width:900px) 33vw, 220px" priority />
                <span>{p.name}</span>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {ranges.length > 1 && (
        <section className="wrap section">
          <h2>Our ranges</h2>
          <div className="ranges">
            {ranges.map((c) => {
              const inside = products.filter((p) => branchIds(categories, c.id).includes(p.categoryId));
              const cover = inside.find((p) => p.photos.length)?.photos[0];
              return (
                <Link key={c.id} href={`/products?category=${c.slug}`} className="range">
                  {cover && <Image src={cover.src} alt="" fill sizes="400px" />}
                  <span><strong>{c.name}</strong>{inside.length} designs</span>
                </Link>
              );
            })}
          </div>
        </section>
      )}

      <section className="wrap section">
        <div className="section-head"><h2>The collection</h2><Link href="/products">Search and filter →</Link></div>
        <div className="grid">{products.slice(0, 8).map((p) => <ProductCard key={p.id} product={p} />)}</div>
      </section>

      <section className="band">
        <div className="wrap section">
          <h2>Our colours</h2>
          <ul className="finish-row">
            {colours.map((c) => <li key={c.id}><Link href={`/products?colour=${c.id}`}><i style={{ background: swatch(c) }} />{c.name}</Link></li>)}
          </ul>
        </div>
      </section>

      <section className="wrap section">
        <h2>How to order</h2>
        <ol className="steps">
          <li><h3>Choose</h3><p>Open a design, then select its size and colour.</p></li>
          <li><h3>Build your list</h3><p>Add as many designs and quantities as your project needs.</p></li>
          <li><h3>Send</h3><p>Send the list to {s.contact} for price and availability.</p></li>
        </ol>
        <div className="actions">
          <Link href="/enquiry" className="btn">Open my enquiry list</Link>
          <a className="btn ghost" href={waLink(s.whatsapp, `Hello ${s.businessName}, I am interested in bulk / dealer supply.`)} target="_blank" rel="noopener noreferrer">Dealer and bulk enquiry</a>
        </div>
      </section>
    </>
  );
}
