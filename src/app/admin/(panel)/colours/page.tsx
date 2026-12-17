import { ActionForm } from "@/components/admin/Forms";
import { requireAdmin } from "@/lib/auth";
import { getColours } from "@/lib/data";
import type { Colour } from "@/lib/types";
import { swatch } from "@/lib/util";
import { deleteColour, saveColour } from "../../actions";

export default async function Colours() {
  await requireAdmin();
  const colours = await getColours();
  const fields = (c?: Colour) => (
    <>
      <input type="hidden" name="id" value={c?.id ?? 0} />
      <div className="a-cols">
        <label>Name *<input name="name" required maxLength={40} defaultValue={c?.name} /></label>
        <label>Light shade<input type="color" name="c1" defaultValue={c?.c1 ?? "#d2b87c"} /></label>
        <label>Dark shade<input type="color" name="c2" defaultValue={c?.c2 ?? "#3d321d"} /></label>
        <label>Position<input type="number" name="sort" defaultValue={c?.sort ?? colours.length + 1} /></label>
      </div>
      <label>Note<input name="note" defaultValue={c?.note} /></label>
    </>
  );
  return (
    <>
      <h1>Colours</h1>
      <details className="a-card"><summary>+ Add colour</summary><ActionForm action={saveColour} submit="Add colour">{fields()}</ActionForm></details>
      {colours.map((c) => (
        <details className="a-card" key={c.id}>
          <summary><i className="a-dot" style={{ background: swatch(c) }} />{c.name}</summary>
          <ActionForm action={saveColour}>{fields(c)}</ActionForm>
          <ActionForm action={deleteColour} submit="Delete colour" confirmText={`Delete ${c.name}? It will be removed from all products.`}><input type="hidden" name="id" value={c.id} /></ActionForm>
        </details>
      ))}
    </>
  );
}
