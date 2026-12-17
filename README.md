# Prime Technocast website (Next.js)

    npm install
    npm run dev      # http://localhost:3000
    npm run build && npm start

- Products, sizes, weights and finishes: `src/data/products.ts`
- Phone, WhatsApp, name, GSTIN, address: `src/data/site.ts`
- Photos: `public/products/`; catalogue PDF: `public/prime-technocast-catalogue.pdf` (generated separately; does not update when products change)
- Before going live, set `NEXT_PUBLIC_SITE_URL` to the real domain (used by sitemap and share previews), then rebuild.

The scripts use `--webpack` because Windows Application Control blocks Next's native compiler on the
original PC; `@next/swc-wasm-nodejs` is the fallback compiler.

## Live site

https://harsh4228.github.io/AeonGlobal/ is rebuilt automatically on every push to `main`.
