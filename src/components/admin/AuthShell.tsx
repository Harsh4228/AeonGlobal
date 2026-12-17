import Link from "next/link";
import Icon from "@/components/Icon";
import { getSettings } from "@/lib/data";

/** Frame shared by the sign-in and password-reset pages. */
export default async function AuthShell({ title, intro, children }: { title: string; intro: string; children: React.ReactNode }) {
  const { businessName } = await getSettings();
  return (
    <main className="a-auth">
      <div className="a-login">
        <span className="a-badge"><Icon name="lock" size={24} /></span>
        <p className="a-brand">{businessName}</p>
        <h1>{title}</h1>
        <p className="a-hint">{intro}</p>
        {children}
      </div>
      <Link href="/" className="a-back">← Back to website</Link>
    </main>
  );
}
