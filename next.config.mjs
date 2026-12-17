// STATIC_EXPORT=1 builds plain files into out/ for GitHub Pages (see .github/workflows/pages.yml).
const staticExport = process.env.STATIC_EXPORT === "1";

/** @type {import('next').NextConfig} */
export default {
  reactStrictMode: true,
  ...(staticExport && {
    output: "export",
    basePath: process.env.NEXT_PUBLIC_BASE_PATH || "",
    trailingSlash: true,
    images: { unoptimized: true },
  }),
};
