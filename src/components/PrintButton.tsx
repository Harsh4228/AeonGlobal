"use client";
export default function PrintButton() {
  return (
    <button type="button" className="btn" onClick={async () => {
      // Lazy images must load before printing, or they come out blank.
      const images = [...document.images];
      images.forEach((i) => (i.loading = "eager"));
      await Promise.all(images.map((i) => i.decode().catch(() => {})));
      window.print();
    }}>Save as PDF / Print</button>
  );
}
