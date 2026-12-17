import Image from "next/image";
import Link from "next/link";
import ProductCard from "@/components/ProductCard";
import { finishes, getProduct, products } from "@/data/products";
import { site, waLink } from "@/data/site";

const panels = ["new-kesh-lion", "horse", "haran-deer"].map((s) => getProduct(s)!);

export default function Home() {
  return (
    <>
      <section className="hero">
        <div className="wrap hero-grid">
          <div>
            <p className="eyebrow">Rajkot · Since {site.since} · Cast aluminium</p>
            <h1>The first thing every guest <em>touches.</em></h1>
            <p className="lead">Lions, peacocks, stags and carved flowers, cast as door handles. Choose a design, pick a size and finish, and send us one message.</p>
            <div className="actions">
              <Link href="/products" className="btn">See the collection</Link>
              <a href={site.catalogue} download className="btn ghost">Download catalogue</a>
            </div>
          </div>
          <div className="panels">
            {panels.map((p) => (
              <Link key={p.slug} href={`/products/${p.slug}`} className="panel">
                <Image src={p.photos[0].src} alt={p.photos[0].alt} fill sizes="(max-width:900px) 33vw, 220px" priority />
                <span>{p.name}</span>
              </Link>
            ))}
          </div>
        </div>
      </section>

      <section className="wrap section">
        <div className="section-head">
          <h2>The collection</h2>
          <Link href="/products">Search and filter →</Link>
        </div>
        <div className="grid">{products.map((p) => <ProductCard key={p.slug} product={p} />)}</div>
      </section>

      <section className="band">
        <div className="wrap section">
          <h2>Our colours</h2>
          <ul className="finish-row">
            {Object.entries(finishes).map(([id, f]) => (
              <li key={id}>
                <Link href="/finishes"><i style={{ background: f.swatch }} />{f.name}</Link>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section className="wrap section">
        <h2>How to order</h2>
        <ol className="steps">
          <li><h3>Choose</h3><p>Open a design, then select its size and finish.</p></li>
          <li><h3>Build your list</h3><p>Add as many designs and quantities as your project needs.</p></li>
          <li><h3>Send on WhatsApp</h3><p>Send the list to {site.contact} to ask for price and availability.</p></li>
        </ol>
        <div className="actions">
          <Link href="/enquiry" className="btn">Open my enquiry list</Link>
          <a className="btn ghost" href={waLink("Hello Prime Technocast, I am interested in bulk / dealer supply.")} target="_blank" rel="noopener noreferrer">Dealer and bulk enquiry</a>
        </div>
      </section>
    </>
  );
}
