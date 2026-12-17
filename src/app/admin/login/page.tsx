import Link from "next/link";
import { connection } from "next/server";
import { redirect } from "next/navigation";
import { ActionForm } from "@/components/admin/Forms";
import AuthShell from "@/components/admin/AuthShell";
import PasswordField from "@/components/admin/PasswordField";
import { hasAccounts, isAdmin } from "@/lib/auth";
import { login } from "../actions";

export default async function LoginPage() {
  await connection();
  if (await isAdmin()) redirect("/admin");
  return (
    <AuthShell title="Admin sign in" intro="Enter your user ID and password.">
      {(await hasAccounts()) ? (
        <ActionForm action={login} submit="Sign in">
          <label>User ID<input name="username" required autoFocus maxLength={60} autoComplete="username" autoCapitalize="none" spellCheck={false} /></label>
          <PasswordField label="Password" name="password" autoComplete="current-password" />
        </ActionForm>
      ) : (
        <p>No password is set yet. Put a password of 8 or more characters after <code>ADMIN_PASSWORD=</code> in the file <code>.env.local</code>, then restart the site.</p>
      )}
      <p className="a-alt"><Link href="/admin/forgot">Forgot password?</Link></p>
    </AuthShell>
  );
}
