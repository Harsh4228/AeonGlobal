import Link from "next/link";
import { connection } from "next/server";
import { redirect } from "next/navigation";
import { ActionForm } from "@/components/admin/Forms";
import PasswordField from "@/components/admin/PasswordField";
import { isAdmin, passwordConfigured } from "@/lib/auth";
import { login } from "../actions";

export default async function LoginPage() {
  await connection();
  if (await isAdmin()) redirect("/admin");
  return (
    <main className="a-login a-card">
      <h1>Admin sign in</h1>
      {(await passwordConfigured()) ? (
        <ActionForm action={login} submit="Sign in">
          <PasswordField label="Password" name="password" autoComplete="current-password" autoFocus />
        </ActionForm>
      ) : (
        <p>No password is set yet. Put a password of 8 or more characters after <code>ADMIN_PASSWORD=</code> in the file <code>.env.local</code>, then restart the site.</p>
      )}
      <p><Link href="/admin/forgot">Forgot password?</Link></p>
    </main>
  );
}
