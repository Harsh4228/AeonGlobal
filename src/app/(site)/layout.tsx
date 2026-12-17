import type { Metadata } from "next";
import Footer from "@/components/Footer";
import Header from "@/components/Header";
import Icon from "@/components/Icon";
import { getCatalog, getSettings } from "@/lib/data";
import { ShopProvider } from "@/lib/shop";
import { waLink } from "@/lib/util";

export async function generateMetadata(): Promise<Metadata> {
  const { businessName } = await getSettings();
  return {
    title: { default: `${businessName} | Door Handles & Curtain Fittings`, template: `%s | ${businessName}` },
    description: `${businessName}: cast door handles, curtain fittings and hardware, with sizes, colours and enquiry online.`,
    openGraph: { siteName: businessName, type: "website" },
  };
}

export default async function SiteLayout({ children }: { children: React.ReactNode }) {
  const [catalog, settings] = await Promise.all([getCatalog(), getSettings()]);
  return (
    <ShopProvider {...catalog} settings={settings}>
      <a href="#main" className="skip">Skip to content</a>
      <Header />
      <main id="main">{children}</main>
      <Footer settings={settings} categories={catalog.categories} />
      <a className="wa-float" href={waLink(settings.whatsapp, `Namaste ${settings.businessName}, I have a question about your products.`)} target="_blank" rel="noopener noreferrer" aria-label="Chat with us on WhatsApp">
        <Icon name="chat" size={28} />
      </a>
    </ShopProvider>
  );
}
