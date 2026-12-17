import Link from "next/link";
import { connection } from "next/server";
import { ActionForm } from "@/components/admin/Forms";
import AuthShell from "@/components/admin/AuthShell";
import PasswordField from "@/components/admin/PasswordField";
import { resetPassword } from "../actions";

// No redirect for signed-in users: after a reset this page must stay to show the new code.
export default async function ForgotPage() {
  await connection();
  return (
    <AuthShell title="Reset password" intro="Use the recovery code you saved to choose a new password.">
      <ActionForm action={resetPassword} submit="Reset password">
        <label>User ID<input name="username" required maxLength={60} autoComplete="username" autoCapitalize="none" spellCheck={false} /></label>
        <label>Recovery code<input name="code" required autoComplete="off" autoCapitalize="characters" spellCheck={false} placeholder="XXXXX-XXXXX-XXXXX-XXXXX" /></label>
        <PasswordField label="New password" name="next" autoComplete="new-password" rules />
        <PasswordField label="New password again" name="again" autoComplete="new-password" />
      </ActionForm>
      <p className="a-hint">No recovery code? Ask another admin user to set a new password for you.</p>
      <p className="a-alt"><Link href="/admin/login">Back to sign in</Link> · <Link href="/admin">Dashboard</Link></p>
    </AuthShell>
  );
}
