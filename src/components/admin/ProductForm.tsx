"use client";
import { useState } from "react";
import { saveProduct } from "@/app/admin/actions";
import type { Category, Colour, Photo, Product, Size } from "@/lib/types";
import { categoryPath, swatch } from "@/lib/util";
import { ActionForm, upload } from "./Forms";

type Draft = { label: string; length: string; weight: string; price: string };
const draft = (s?: Size): Draft => ({ label: s?.label ?? "", length: String(s?.length ?? ""), weight: String(s?.weight ?? ""), price: s?.price ?? "" });

export default function ProductForm({ product: p, categories, colours, nextSort }: {
  product?: Product; categories: Category[]; colours: Colour[]; nextSort: number;
}) {
  const [sizes, setSizes] = useState<Draft[]>(p?.sizes.map(draft) ?? [draft()]);
  const [photos, setPhotos] = useState<Photo[]>(p?.photos ?? []);
  const [busy, setBusy] = useState("");

  const size = (i: number, key: keyof Draft, value: string) => setSizes(sizes.map((s, j) => (j === i ? { ...s, [key]: value } : s)));
  const photo = (i: number, patch: Partial<Photo>) => setPhotos(photos.map((s, j) => (j === i ? { ...s, ...patch } : s)));
  const move = (i: number, by: number) => {
    const next = [...photos];
    [next[i], next[i + by]] = [next[i + by], next[i]];
    setPhotos(next);
  };
  const add = async (input: HTMLInputElement) => {
    const files = [...(input.files ?? [])];
    for (const [i, file] of files.entries()) {
      setBusy(`Uploading ${i + 1} of ${files.length}…`);
      try {
        const src = await upload(file, "image");
        setPhotos((list) => [...list, { src, alt: "" }]);
      } catch (error) {
        setBusy((error as Error).message);
        input.value = "";
        return;
      }
    }
    setBusy(files.length ? "Uploaded. Press Save to keep the photos." : "");
    input.value = "";
  };

  return (
    <ActionForm action={saveProduct} submit={p ? "Save changes" : "Add product"} className="a-form a-sticky">
      <input type="hidden" name="id" value={p?.id ?? 0} />
      <input type="hidden" name="sizes" value={JSON.stringify(sizes)} />
      <input type="hidden" name="photos" value={JSON.stringify(photos)} />

      <section className="a-card">
        <h2>Basics</h2>
        <div className="a-cols">
          <label>Name *<input name="name" required maxLength={80} defaultValue={p?.name} /></label>
          <label>Meaning or short subtitle<input name="meaning" maxLength={80} defaultValue={p?.meaning} /></label>
          <label>Category *
            <select name="categoryId" required defaultValue={p?.categoryId ?? ""}>
              <option value="" disabled>Choose…</option>
              {categories.map((c) => <option key={c.id} value={c.id}>{categoryPath(categories, c.id)}</option>)}
            </select>
          </label>
          <label>Material<input name="material" maxLength={80} defaultValue={p?.material ?? "Aluminium"} /></label>
        </div>
        <label>Description<textarea name="summary" rows={3} maxLength={1000} defaultValue={p?.summary} /></label>
      </section>

      <section className="a-card">
        <h2>Sizes *</h2>
        <p className="a-hint">Give a length in mm, or a name such as “L + R pair”. Leave price empty to show “Ask for price”.</p>
        {sizes.map((s, i) => (
          <div className="a-size" key={i}>
            <label>Length (mm)<input type="number" min="0" value={s.length} onChange={(e) => size(i, "length", e.target.value)} /></label>
            <label>Name<input value={s.label} placeholder={s.length ? `${s.length} mm` : ""} onChange={(e) => size(i, "label", e.target.value)} /></label>
            <label>Weight (g)<input type="number" min="0" value={s.weight} onChange={(e) => size(i, "weight", e.target.value)} /></label>
            <label>Price<input value={s.price} placeholder="₹" onChange={(e) => size(i, "price", e.target.value)} /></label>
            <button type="button" className="a-btn small ghost" disabled={sizes.length === 1} onClick={() => setSizes(sizes.filter((_, j) => j !== i))}>Remove</button>
          </div>
        ))}
        <button type="button" className="a-btn small ghost" onClick={() => setSizes([...sizes, draft()])}>+ Add size</button>
      </section>

      <section className="a-card">
        <h2>Colours</h2>
        <div className="a-checks">
          {colours.map((c) => (
            <label key={c.id}>
              <input type="checkbox" name="colours" value={c.id} defaultChecked={p ? p.colours.includes(c.id) : true} />
              <i style={{ background: swatch(c) }} />{c.name}
            </label>
          ))}
        </div>
      </section>

      <section className="a-card">
        <h2>Photos</h2>
        <p className="a-hint">The first photo is the main one. Link a photo to a colour and the site shows it when a buyer picks that colour.</p>
        <div className="a-photos">
          {photos.map((ph, i) => (
            <figure key={ph.src}>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={ph.src} alt={ph.alt} />
              <select aria-label="Photo colour" value={ph.colour ?? ""} onChange={(e) => photo(i, { colour: Number(e.target.value) || undefined })}>
                <option value="">Any colour</option>
                {colours.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
              </select>
              <input aria-label="Photo description" placeholder="Describe the photo" value={ph.alt} onChange={(e) => photo(i, { alt: e.target.value })} />
              <div className="a-row">
                <button type="button" className="a-btn small ghost" aria-label="Move earlier" disabled={i === 0} onClick={() => move(i, -1)}>←</button>
                <button type="button" className="a-btn small ghost" aria-label="Move later" disabled={i === photos.length - 1} onClick={() => move(i, 1)}>→</button>
                <button type="button" className="a-btn small danger" onClick={() => setPhotos(photos.filter((_, j) => j !== i))}>Remove</button>
              </div>
            </figure>
          ))}
        </div>
        <label>Add photos (JPG, PNG or WEBP, up to 8 MB each)
          <input type="file" multiple accept="image/jpeg,image/png,image/webp" onChange={(e) => add(e.target)} />
        </label>
        <p className="a-hint" role="status">{busy}</p>
      </section>

      <section className="a-card">
        <h2>Visibility</h2>
        <div className="a-checks">
          <label><input type="checkbox" name="visible" defaultChecked={p?.visible ?? true} />Show on website</label>
          <label><input type="checkbox" name="featured" defaultChecked={p?.featured ?? false} />Feature on home page</label>
        </div>
        <label className="a-narrow">Position (lower comes first)<input type="number" name="sort" defaultValue={p?.sort ?? nextSort} /></label>
      </section>
    </ActionForm>
  );
}
