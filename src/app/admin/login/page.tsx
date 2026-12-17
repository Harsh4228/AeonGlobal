import Link from "next/link";
import { connection } from "next/server";
import { redirect } from "next/navigation";
import { ActionForm } from "@/components/admin/Forms";
import AuthShell from "@/components/admin/AuthShell";
import PasswordField from "@/components/admin/PasswordField";
import { isAdmin, passwordConfigured } from "@/lib/auth";
import { login } from "../actions";

export default async function LoginPage() {
  await connection();
  if (await isAdmin()) redirect("/admin");
  return (
    <AuthShell title="Admin sign in" intro="Enter your password to manage your website.">
      {(await passwordConfigured()) ? (
        <ActionForm action={login} submit="Sign in">
          <PasswordField label="Password" name="password" autoComplete="current-password" autoFocus />
        </ActionForm>
      ) : (
        <p>No password is set yet. Put a password of 8 or more characters after <code>ADMIN_PASSWORD=</code> in the file <code>.env.local</code>, then restart the site.</p>
      )}
      <p className="a-alt"><Link href="/admin/forgot">Forgot password?</Link></p>
    </AuthShell>
  );
}
