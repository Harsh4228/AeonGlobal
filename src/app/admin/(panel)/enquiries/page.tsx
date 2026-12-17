import { ActionForm, ConfirmButton } from "@/components/admin/Forms";
import { requireAdmin } from "@/lib/auth";
import { getEnquiries, getSettings } from "@/lib/data";
import { waLink } from "@/lib/util";
import { deleteEnquiry, updateEnquiry } from "../../actions";

const statuses = ["new", "contacted", "won", "lost"];

export default async function Enquiries({ searchParams }: { searchParams: Promise<{ status?: string }> }) {
  await requireAdmin();
  const status = (await searchParams).status ?? "";
  const [all, settings] = await Promise.all([getEnquiries(), getSettings()]);
  const list = all.filter((e) => !status || e.status === status);
  return (
    <>
      <div className="a-head"><h1>Enquiries</h1><a className="a-btn ghost" href="/admin/export/enquiries">Download for Excel</a></div>
      <p className="a-row">{["", ...statuses].map((s) => <a key={s} className={`a-btn small ${s === status ? "" : "ghost"}`} href={s ? `?status=${s}` : "?"}>{s || "all"}</a>)}</p>
      {list.map((e) => {
        const digits = e.phone.replace(/\D/g, "");
        return (
          <article className="a-card" key={e.id}>
            <h2>{e.name} <span className={`a-tag ${e.status}`}>{e.status}</span></h2>
            <p className="a-hint">{new Date(e.created).toLocaleString("en-IN", { timeZone: "Asia/Kolkata" })} · {e.city || "city not given"}</p>
            <p><a href={`tel:${e.phone}`}>{e.phone}</a> · <a target="_blank" rel="noopener noreferrer" href={waLink(digits.length === 10 ? `91${digits}` : digits, `Namaste ${e.name}, this is ${settings.businessName} about your enquiry.`)}>Reply on WhatsApp</a></p>
            <ul>{e.items.map((i, n) => <li key={n}>{i.name} — {i.size} — {i.colour} × {i.qty}</li>)}</ul>
            {e.note && <p>“{e.note}”</p>}
            <ActionForm action={updateEnquiry}>
              <input type="hidden" name="id" value={e.id} />
              <div className="a-cols">
                <label>Status<select name="status" defaultValue={e.status}>{statuses.map((s) => <option key={s}>{s}</option>)}</select></label>
                <label>Private note<input name="memo" defaultValue={e.memo} /></label>
              </div>
            </ActionForm>
            <form action={deleteEnquiry}><input type="hidden" name="id" value={e.id} /><ConfirmButton message={`Delete the enquiry from ${e.name}?`}>Delete</ConfirmButton></form>
          </article>
        );
      })}
      {!list.length && <p>No enquiries here yet.</p>}
    </>
  );
}
