import type { Metadata } from "next";
import { Fraunces, Manrope } from "next/font/google";
import { siteUrl } from "@/lib/util";
import "./globals.css";

const display = Fraunces({ subsets: ["latin"], style: ["normal", "italic"], variable: "--display" });
const body = Manrope({ subsets: ["latin"], variable: "--body" });

export const metadata: Metadata = { metadataBase: new URL(siteUrl()) };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${display.variable} ${body.variable}`}>
      <body>{children}</body>
    </html>
  );
}
