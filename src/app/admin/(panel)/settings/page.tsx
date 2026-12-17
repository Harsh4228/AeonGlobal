import { ActionForm } from "@/components/admin/Forms";
import PasswordField from "@/components/admin/PasswordField";
import { hasRecoveryCode, requireAdmin } from "@/lib/auth";
import { getSettings } from "@/lib/data";
import type { Settings } from "@/lib/types";
import { changePassword, createRecoveryCode, saveSettings } from "../../actions";

const groups: [string, [keyof Settings, string][]][] = [
  ["Business", [["businessName", "Business name"], ["contact", "Contact person"], ["legalName", "Legal name (GST)"], ["gstin", "GSTIN"], ["since", "Since (year)"], ["address", "Address"]]],
  ["Contact", [["phone", "Phone with country code"], ["whatsapp", "WhatsApp with country code"], ["email", "Email"]]],
  ["Home page", [["announcement", "Announcement bar (empty = hidden)"], ["heroEyebrow", "Small line above heading"], ["heroTitle", "Heading"], ["heroHighlight", "Highlighted word"], ["heroText", "Text under heading"]]],
];

export default async function SettingsPage() {
  await requireAdmin();
  const [settings, recovery] = await Promise.all([getSettings(), hasRecoveryCode()]);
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
        <h2>Change password</h2>
        <ActionForm action={changePassword} submit="Change password">
          <div className="a-cols">
            <PasswordField label="Current password" name="current" autoComplete="current-password" />
            <PasswordField label="New password" name="next" autoComplete="new-password" rules />
            <PasswordField label="New password again" name="again" autoComplete="new-password" />
          </div>
        </ActionForm>
      </section>
      <section className="a-card" id="recovery">
        <h2>Forgot-password recovery code</h2>
        <p className="a-hint">{recovery ? "A code exists. Create a new one if you lost it." : "No code yet. Create one now, so a forgotten password can be reset."}</p>
        <ActionForm action={createRecoveryCode} submit={recovery ? "Create a new code" : "Create recovery code"}>
          <PasswordField label="Your password" name="password" autoComplete="current-password" />
        </ActionForm>
      </section>
      <section className="a-card">
        <h2>Backup</h2>
        <p className="a-hint">Downloads all products, categories, colours, enquiries and settings. Photos stay where they are stored.</p>
        <p><a className="a-btn ghost" href="/admin/export/backup">Download backup</a></p>
      </section>
    </>
  );
}
