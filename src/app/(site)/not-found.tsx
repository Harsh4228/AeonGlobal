import Link from "next/link";

export default function NotFound() {
  return (
    <div className="wrap section narrow">
      <h1>Page not found</h1>
      <p className="lead">That door does not open.</p>
      <Link href="/products" className="btn">Go to the collection</Link>
    </div>
  );
}
