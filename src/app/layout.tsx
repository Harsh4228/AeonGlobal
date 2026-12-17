import type { Metadata } from "next";
import { Fraunces, Manrope } from "next/font/google";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import { EnquiryProvider } from "@/lib/enquiry";
import { site } from "@/data/site";
import "./globals.css";

const display = Fraunces({ subsets: ["latin"], style: ["normal", "italic"], variable: "--display" });
const body = Manrope({ subsets: ["latin"], variable: "--body" });

export const metadata: Metadata = {
  metadataBase: new URL(site.url),
  title: { default: "Prime Technocast | Aluminium Glass Door Handles", template: "%s | Prime Technocast" },
  description: "Sculpted cast aluminium pull handles for glass doors: lion, peacock, deer, horse and ornate designs in antique and polished finishes.",
  openGraph: { siteName: site.name, type: "website", images: [`${site.url}/products/dhanush.jpg`] },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${display.variable} ${body.variable}`}>
      <body>
        <a href="#main" className="skip">Skip to content</a>
        <EnquiryProvider>
          <Header />
          <main id="main">{children}</main>
          <Footer />
        </EnquiryProvider>
      </body>
    </html>
  );
}
