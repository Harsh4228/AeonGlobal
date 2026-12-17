import Link from "next/link";
import { connection } from "next/server";
import { ActionForm } from "@/components/admin/Forms";
import PasswordField from "@/components/admin/PasswordField";
import { hasRecoveryCode } from "@/lib/auth";
import { resetPassword } from "../actions";

// No redirect for signed-in users: after a reset this page must stay to show the new code.
export default async function ForgotPage() {
  await connection();
  return (
    <main className="a-login a-card">
      <h1>Reset password</h1>
      {(await hasRecoveryCode()) ? (
        <>
          <p className="a-hint">Enter the recovery code you saved, then choose a new password.</p>
          <ActionForm action={resetPassword} submit="Reset password">
            <label>Recovery code<input name="code" required autoComplete="off" autoCapitalize="characters" spellCheck={false} placeholder="XXXXX-XXXXX-XXXXX-XXXXX" /></label>
            <PasswordField label="New password" name="next" autoComplete="new-password" rules />
            <PasswordField label="New password again" name="again" autoComplete="new-password" />
          </ActionForm>
        </>
      ) : (
        <p>No recovery code has been created for this site. Ask your website developer to reset the password.</p>
      )}
      <p><Link href="/admin/login">Back to sign in</Link> · <Link href="/admin">Dashboard</Link></p>
    </main>
  );
}
