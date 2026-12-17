import { ActionForm } from "@/components/admin/Forms";
import PasswordField from "@/components/admin/PasswordField";
import { listUsers, requireAdmin } from "@/lib/auth";
import { addUser, changePassword, changeUsername, createRecoveryCode, deleteUser, setUserPassword } from "../../actions";

const mine = <PasswordField label="Your current password" name="current" autoComplete="current-password" />;
const newPasswords = (
  <>
    <PasswordField label="New password" name="next" autoComplete="new-password" rules />
    <PasswordField label="New password again" name="again" autoComplete="new-password" />
  </>
);

export default async function Users() {
  const me = await requireAdmin();
  const others = (await listUsers()).filter((u) => u.id !== me.id);
  return (
    <>
      <h1>Users</h1>
      <p className="a-hint">You are signed in as <strong>{me.username}</strong>. Every user can manage the whole website. Passwords are stored scrambled, so they can be changed but never read.</p>

      <section className="a-card">
        <h2>My user ID</h2>
        <ActionForm action={changeUsername} submit="Change user ID">
          <div className="a-cols">
            <label>User ID<input name="username" required maxLength={60} defaultValue={me.username} autoCapitalize="none" spellCheck={false} autoComplete="username" /></label>
            {mine}
          </div>
        </ActionForm>
      </section>
      <section className="a-card">
        <h2>My password</h2>
        <ActionForm action={changePassword} submit="Change password">
          <div className="a-cols">{mine}{newPasswords}</div>
        </ActionForm>
      </section>
      <section className="a-card" id="recovery">
        <h2>My recovery code</h2>
        <p className="a-hint">{me.recovery ? "A code exists. Create a new one if you lost it." : "No code yet. Create one now, so a forgotten password can be reset."}</p>
        <ActionForm action={createRecoveryCode} submit={me.recovery ? "Create a new code" : "Create recovery code"}>{mine}</ActionForm>
      </section>

      <h2>Other users</h2>
      <details className="a-card">
        <summary>+ Add user</summary>
        <ActionForm action={addUser} submit="Add user">
          <div className="a-cols">
            <label>User ID<input name="username" required maxLength={60} autoCapitalize="none" spellCheck={false} autoComplete="off" /></label>
            {newPasswords}
          </div>
          {mine}
        </ActionForm>
      </details>
      {others.map((u) => (
        <details className="a-card" key={u.id}>
          <summary>{u.username} <span className="a-hint">added {new Date(u.created).toLocaleDateString("en-IN", { timeZone: "Asia/Kolkata" })}</span></summary>
          <ActionForm action={setUserPassword} submit="Set new password">
            <input type="hidden" name="id" value={u.id} />
            <div className="a-cols">{newPasswords}{mine}</div>
          </ActionForm>
          <ActionForm action={deleteUser} submit="Delete user" confirmText={`Delete ${u.username}? They will no longer be able to sign in.`}>
            <input type="hidden" name="id" value={u.id} />
            {mine}
          </ActionForm>
        </details>
      ))}
      {!others.length && <p className="a-hint">Only you so far.</p>}
    </>
  );
}
