import { ActionForm } from "@/components/admin/Forms";
import { requireAdmin } from "@/lib/auth";
import { getSettings } from "@/lib/data";
import type { Settings } from "@/lib/types";
import { saveSettings } from "../../actions";

const groups: [string, [keyof Settings, string][]][] = [
  ["Business", [["businessName", "Business name"], ["contact", "Contact person"], ["legalName", "Legal name (GST)"], ["gstin", "GSTIN"], ["since", "Since (year)"], ["address", "Address"]]],
  ["Contact", [["phone", "Phone with country code"], ["whatsapp", "WhatsApp with country code"], ["email", "Email"], ["contact2", "Second contact name"], ["phone2", "Second phone with country code"]]],
  ["Home page", [["announcement", "Announcement bar (empty = hidden)"], ["heroEyebrow", "Small line above heading"], ["heroTitle", "Heading"], ["heroHighlight", "Highlighted word"], ["heroText", "Text under heading"]]],
];

export default async function SettingsPage() {
  await requireAdmin();
  const settings = await getSettings();
  return (
    <>
      <h1>Settings</h1>
      <ActionForm action={saveSettings}>
        {groups.map(([title, fields]) => (
          <section className="a-card" key={title}>
            <h2>{title}</h2>
            <div className="a-cols">{fields.map(([key, label]) => <label key={key}>{label}<input name={key} defaultValue={settings[key]} /></label>)}</div>
          </section>
        ))}
      </ActionForm>
      <section className="a-card">
        <h2>Backup</h2>
        <p className="a-hint">Downloads all products, categories, colours, enquiries and settings. Photos stay where they are stored.</p>
        <p><a className="a-btn ghost" href="/admin/export/backup">Download backup</a></p>
      </section>
    </>
  );
}
