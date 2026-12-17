"use server";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { checkLogin, checkRecoveryCode, cleanUsername, createUser, endSession, findUser, newRecoveryCode, removeUser, renameUser, requireAdmin, savePassword, startSession, tooMany } from "@/lib/auth";
import { getCategories, getProducts, getSettings } from "@/lib/data";
import { getDb, nextId, setSetting } from "@/lib/db";
import { ownSrc, removeUnused, ticket, type Kind } from "@/lib/media";
import type { EnquiryStatus, Photo, Settings, Size } from "@/lib/types";
import { passwordProblem, slugify, usernameProblem } from "@/lib/util";

export type State = { error?: string; ok?: string; code?: string };

const text = (f: FormData, key: string, max = 200) => String(f.get(key) ?? "").trim().slice(0, max);
const int = (f: FormData, key: string) => Math.trunc(Number(f.get(key))) || 0;
const done = (ok = "Saved."): State => {
  revalidatePath("/", "layout");
  return { ok };
};

async function uniqueSlug(collection: "products" | "categories", name: string, id: number) {
  const db = await getDb();
  const base = slugify(name) || "item";
  let slug = base;
  for (let n = 2; await db.collection(collection).findOne({ slug, id: { $ne: id } }); n++) slug = `${base}-${n}`;
  return slug;
}

export async function login(_: State, form: FormData): Promise<State> {
  if (await tooMany("login", 8, 15)) return { error: "Too many attempts. Wait 15 minutes and try again." };
  const user = await checkLogin(text(form, "username", 60), String(form.get("password") ?? ""));
  if (!user) return { error: "Wrong user ID or password." };
  await startSession(user.id);
  redirect("/admin");
}

export async function logout() {
  await endSession();
  redirect("/admin/login");
}

export async function uploadTicket(kind: Kind) {
  await requireAdmin();
  return ticket(kind === "pdf" ? "pdf" : "image");
}

export async function saveProduct(_: State, form: FormData): Promise<State> {
  await requireAdmin();
  const id = int(form, "id");
  const name = text(form, "name", 80);
  const categoryId = int(form, "categoryId");
  if (!name) return { error: "Enter a product name." };
  if (!(await getCategories()).some((c) => c.id === categoryId)) return { error: "Choose a category." };
  const old = (await getProducts()).find((p) => p.id === id);
  if (id && !old) return { error: "This product no longer exists." };

  let sizes: Size[], photos: Photo[];
  try {
    sizes = (JSON.parse(text(form, "sizes", 5000)) as Size[])
      .map((s) => ({
        label: String(s.label ?? "").trim().slice(0, 40) || (Number(s.length) > 0 ? `${Number(s.length)} mm` : ""),
        length: Number(s.length) > 0 ? Number(s.length) : undefined,
        weight: Number(s.weight) > 0 ? Number(s.weight) : undefined,
        price: String(s.price ?? "").trim().slice(0, 30) || undefined,
      }))
      .filter((s) => s.label);
    photos = (JSON.parse(text(form, "photos", 30000)) as Photo[])
      .filter((p) => ownSrc(p.src))
      .map((p) => ({ src: p.src, alt: String(p.alt ?? "").slice(0, 200) || name, colour: Number(p.colour) || undefined }));
  } catch {
    return { error: "The form data was not readable. Reload the page and try again." };
  }
  if (!sizes.length) return { error: "Add at least one size." };
  if (new Set(sizes.map((s) => s.label)).size !== sizes.length) return { error: "Two sizes have the same name." };

  const record = {
    // Keep the address unless the name changed, so shared links keep working.
    slug: old?.name === name ? old.slug : await uniqueSlug("products", name, id),
    name, meaning: text(form, "meaning", 80), categoryId, summary: text(form, "summary", 1000), material: text(form, "material", 80),
    sizes, colours: form.getAll("colours").map(Number), photos,
    featured: !!form.get("featured"), visible: !!form.get("visible"), sort: int(form, "sort"),
  };
  const products = (await getDb()).collection("products");
  if (old) {
    await products.updateOne({ id }, { $set: record });
    await removeUnused(old.photos.map((p) => p.src));
    revalidatePath("/", "layout");
    return { ok: "Saved." };
  }
  const newId = await nextId("products");
  await products.insertOne({ id: newId, views: 0, ...record });
  revalidatePath("/", "layout");
  redirect(`/admin/products/${newId}?created=1`);
}

export async function productAction(form: FormData) {
  await requireAdmin();
  const id = int(form, "id");
  const product = (await getProducts()).find((p) => p.id === id);
  if (!product) return;
  const products = (await getDb()).collection("products");
  const what = form.get("do");
  if (what === "visible") await products.updateOne({ id }, { $set: { visible: !product.visible } });
  if (what === "featured") await products.updateOne({ id }, { $set: { featured: !product.featured } });
  if (what === "duplicate") {
    const name = `${product.name} copy`;
    await products.insertOne({ ...product, id: await nextId("products"), slug: await uniqueSlug("products", name, 0), name, featured: false, visible: false, views: 0 });
  }
  if (what === "delete") {
    await products.deleteOne({ id });
    await removeUnused(product.photos.map((p) => p.src));
  }
  revalidatePath("/", "layout");
}

export async function saveCategory(_: State, form: FormData): Promise<State> {
  await requireAdmin();
  const id = int(form, "id");
  const name = text(form, "name", 80);
  const parentId = int(form, "parentId") || null;
  if (!name) return { error: "Enter a category name." };
  const all = await getCategories();
  if (parentId) {
    if (!all.some((c) => c.id === parentId && !c.parentId && c.id !== id)) return { error: "Choose a main category as the parent." };
    if (id && all.some((c) => c.parentId === id)) return { error: "This category has sub-categories, so it must stay a main category." };
  }
  const old = all.find((c) => c.id === id);
  const sent = text(form, "pdf", 500);
  const record = {
    slug: old?.name === name ? old.slug : await uniqueSlug("categories", name, id),
    name, description: text(form, "description", 500), parentId, sort: int(form, "sort"),
    visible: !!form.get("visible"), pdf: ownSrc(sent) ? sent : "",
  };
  const categories = (await getDb()).collection("categories");
  if (old) await categories.updateOne({ id }, { $set: record });
  else await categories.insertOne({ id: await nextId("categories"), ...record });
  if (old?.pdf) await removeUnused([old.pdf]);
  return done(old ? "Saved." : "Category added.");
}

export async function deleteCategory(_: State, form: FormData): Promise<State> {
  await requireAdmin();
  const id = int(form, "id");
  const db = await getDb();
  if (await db.collection("products").findOne({ categoryId: id })) return { error: "Move or delete its products first." };
  if (await db.collection("categories").findOne({ parentId: id })) return { error: "Delete its sub-categories first." };
  const old = (await getCategories()).find((c) => c.id === id);
  await db.collection("categories").deleteOne({ id });
  if (old?.pdf) await removeUnused([old.pdf]);
  return done("Deleted.");
}

export async function saveColour(_: State, form: FormData): Promise<State> {
  await requireAdmin();
  const id = int(form, "id");
  const name = text(form, "name", 40);
  const [c1, c2] = [text(form, "c1"), text(form, "c2")];
  if (!name) return { error: "Enter a colour name." };
  if (![c1, c2].every((c) => /^#[0-9a-f]{6}$/i.test(c))) return { error: "Choose both shades." };
  const record = { name, c1, c2, note: text(form, "note", 200), sort: int(form, "sort") };
  const colours = (await getDb()).collection("colours");
  if (id) await colours.updateOne({ id }, { $set: record });
  else await colours.insertOne({ id: await nextId("colours"), ...record });
  return done(id ? "Saved." : "Colour added. Tick it on the products that come in it.");
}

export async function deleteColour(_: State, form: FormData): Promise<State> {
  await requireAdmin();
  const id = int(form, "id");
  const db = await getDb();
  const products = db.collection<{ colours: number[]; photos: Photo[] }>("products");
  await products.updateMany({}, { $pull: { colours: id } });
  await products.updateMany({ "photos.colour": id }, { $unset: { "photos.$[p].colour": "" } }, { arrayFilters: [{ "p.colour": id }] });
  await db.collection("colours").deleteOne({ id });
  return done("Deleted.");
}

export async function updateEnquiry(_: State, form: FormData): Promise<State> {
  await requireAdmin();
  const status = text(form, "status") as EnquiryStatus;
  if (!["new", "contacted", "won", "lost"].includes(status)) return { error: "Unknown status." };
  await (await getDb()).collection("enquiries").updateOne({ id: int(form, "id") }, { $set: { status, memo: text(form, "memo", 1000) } });
  return done();
}

export async function deleteEnquiry(form: FormData) {
  await requireAdmin();
  await (await getDb()).collection("enquiries").deleteOne({ id: int(form, "id") });
  revalidatePath("/admin", "layout");
}

export async function saveSettings(_: State, form: FormData): Promise<State> {
  await requireAdmin();
  const next = { ...(await getSettings()) };
  for (const key of Object.keys(next) as (keyof Settings)[]) if (form.has(key)) next[key] = text(form, key, 500);
  next.phone = next.phone.replace(/\s/g, "");
  next.whatsapp = next.whatsapp.replace(/\D/g, "");
  next.phone2 = next.phone2.replace(/\s/g, "");
  if (next.phone2 && !/^\+\d{10,15}$/.test(next.phone2)) return { error: "Enter the second phone with country code, or leave it empty." };
  if (!next.businessName) return { error: "Business name cannot be empty." };
  if (!/^\+\d{10,15}$/.test(next.phone)) return { error: "Enter the phone number with country code, for example +917984240411." };
  if (!/^\d{10,15}$/.test(next.whatsapp)) return { error: "Enter the WhatsApp number with country code." };
  await setSetting("site", next);
  return done();
}

const newPassword = (form: FormData) => {
  const next = String(form.get("next") ?? "");
  const error = passwordProblem(next) || (next !== String(form.get("again") ?? "") ? "The two new passwords do not match." : "");
  return { next, error };
};

/** Every account change asks for the signed-in person's own password again. */
async function confirmed(form: FormData) {
  const me = await requireAdmin();
  if (await tooMany("password", 10, 15)) return { me, error: "Too many attempts. Try again later." };
  const ok = await checkLogin(me.username, String(form.get("current") ?? ""));
  return { me, error: ok ? "" : "Your current password is wrong." };
}

export async function changeUsername(_: State, form: FormData): Promise<State> {
  const { me, error } = await confirmed(form);
  if (error) return { error };
  const username = cleanUsername(text(form, "username", 60));
  const problem = usernameProblem(username);
  if (problem) return { error: problem };
  if (!(await renameUser(me.id, username))) return { error: "That user ID is already taken." };
  revalidatePath("/admin", "layout");
  return { ok: `Your user ID is now ${username}.` };
}

export async function changePassword(_: State, form: FormData): Promise<State> {
  const { me, error } = await confirmed(form);
  if (error) return { error };
  const next = newPassword(form);
  if (next.error) return { error: next.error };
  await savePassword(me.id, next.next);
  await startSession(me.id);
  return { ok: "Password changed. Other devices are now signed out." };
}

export async function createRecoveryCode(_: State, form: FormData): Promise<State> {
  const { me, error } = await confirmed(form);
  if (error) return { error };
  const code = await newRecoveryCode(me.id);
  revalidatePath("/admin", "layout");
  return { ok: "New code created. Any older code no longer works.", code };
}

export async function addUser(_: State, form: FormData): Promise<State> {
  const { error } = await confirmed(form);
  if (error) return { error };
  const username = cleanUsername(text(form, "username", 60));
  const problem = usernameProblem(username);
  if (problem) return { error: problem };
  const next = newPassword(form);
  if (next.error) return { error: next.error };
  if (!(await createUser(username, next.next))) return { error: "That user ID is already taken." };
  revalidatePath("/admin", "layout");
  return { ok: `Added ${username}.` };
}

export async function setUserPassword(_: State, form: FormData): Promise<State> {
  const { me, error } = await confirmed(form);
  if (error) return { error };
  const id = int(form, "id");
  if (id === me.id) return { error: "Use “Change password” for your own account." };
  const next = newPassword(form);
  if (next.error) return { error: next.error };
  await savePassword(id, next.next);
  return { ok: "New password set. That person is signed out." };
}

export async function deleteUser(_: State, form: FormData): Promise<State> {
  const { me, error } = await confirmed(form);
  if (error) return { error };
  const id = int(form, "id");
  if (id === me.id) return { error: "You cannot delete the account you are signed in with." };
  await removeUser(id);
  revalidatePath("/admin", "layout");
  return { ok: "User removed." };
}

export async function resetPassword(_: State, form: FormData): Promise<State> {
  if (await tooMany("recover", 5, 30)) return { error: "Too many attempts. Wait 30 minutes and try again." };
  const next = newPassword(form);
  if (next.error) return { error: next.error };
  const user = await findUser(text(form, "username", 60));
  if (!user || !checkRecoveryCode(user, String(form.get("code") ?? ""))) return { error: "The user ID or recovery code is not correct." };
  await savePassword(user.id, next.next);
  const code = await newRecoveryCode(user.id);
  await startSession(user.id);
  return { ok: "Password reset. You are signed in.", code };
}
