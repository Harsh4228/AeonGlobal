// Set only when the site is served from a sub-folder, such as GitHub Pages.
export const basePath = process.env.NEXT_PUBLIC_BASE_PATH ?? "";

export const site = {
  name: "Prime Technocast",
  contact: "Parthiv Hirpara",
  legalName: "Parthiv Bharatbhai Hirpara",
  gstin: "24BSZPH0120A1ZA",
  address: "4/5 Corner, Plot 61, Aeon Global, Mira Udhyog, Rajkot, Gujarat",
  since: 2026,
  phoneDisplay: "+91 79842 40411",
  phone: "+917984240411",
  whatsapp: "917984240411",
  url:
    process.env.NEXT_PUBLIC_SITE_URL ??
    (process.env.NEXT_PUBLIC_VERCEL_PROJECT_PRODUCTION_URL
      ? `https://${process.env.NEXT_PUBLIC_VERCEL_PROJECT_PRODUCTION_URL}`
      : "http://localhost:3000"),
  catalogue: `${basePath}/prime-technocast-catalogue.pdf`,
};

export const waLink = (text: string) => `https://wa.me/${site.whatsapp}?text=${encodeURIComponent(text)}`;
