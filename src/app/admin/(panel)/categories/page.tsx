import { ActionForm, PdfField } from "@/components/admin/Forms";
import { requireAdmin } from "@/lib/auth";
import { getCategories, getProducts } from "@/lib/data";
import type { Category } from "@/lib/types";
import { categoryPath } from "@/lib/util";
import { deleteCategory, saveCategory } from "../../actions";

export default async function Categories() {
  await requireAdmin();
  const [categories, products] = await Promise.all([getCategories(), getProducts()]);
  const mains = categories.filter((c) => !c.parentId);
  const ordered = mains.flatMap((m) => [m, ...categories.filter((c) => c.parentId === m.id)]);

  const fields = (c?: Category) => (
    <>
      <input type="hidden" name="id" value={c?.id ?? 0} />
      <div className="a-cols">
        <label>Name *<input name="name" required maxLength={80} defaultValue={c?.name} /></label>
        <label>Inside
          <select name="parentId" defaultValue={c?.parentId ?? ""}>
            <option value="">Nothing — main category</option>
            {mains.filter((m) => m.id !== c?.id).map((m) => <option key={m.id} value={m.id}>{m.name}</option>)}
          </select>
        </label>
        <label>Position<input type="number" name="sort" defaultValue={c?.sort ?? categories.length + 1} /></label>
      </div>
      <label>Description<textarea name="description" rows={2} defaultValue={c?.description} /></label>
      <PdfField value={c?.pdf ?? ""} />
      <div className="a-checks"><label><input type="checkbox" name="visible" defaultChecked={c?.visible ?? true} />Show on website</label></div>
    </>
  );

  return (
    <>
      <h1>Categories</h1>
      <p className="a-hint">A main category is a product range (handles, knobs…). Sub-categories group designs inside it.</p>
      <details className="a-card"><summary>+ Add category</summary><ActionForm action={saveCategory} submit="Add category">{fields()}</ActionForm></details>
      {ordered.map((c) => (
        <details className="a-card" key={c.id}>
          <summary>{categoryPath(categories, c.id)} <span className="a-hint">({products.filter((p) => p.categoryId === c.id).length} products{c.visible ? "" : ", hidden"})</span></summary>
          <ActionForm action={saveCategory}>{fields(c)}</ActionForm>
          <ActionForm action={deleteCategory} submit="Delete category" confirmText={`Delete ${c.name}?`}><input type="hidden" name="id" value={c.id} /></ActionForm>
        </details>
      ))}
    </>
  );
}
