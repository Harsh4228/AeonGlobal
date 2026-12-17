// Copies the settings in .env.local to the linked Vercel project (Production).
// Run it yourself: node scripts/vercel-env.mjs     Values are never printed.
import { spawnSync } from "node:child_process";
import { readFileSync } from "node:fs";

const wanted = ["MONGODB_URI", "ADMIN_PASSWORD", "CLOUDINARY_CLOUD_NAME", "CLOUDINARY_API_KEY", "CLOUDINARY_API_SECRET"];
const env = {};
for (const line of readFileSync(".env.local", "utf8").split(/\r?\n/)) {
  const match = /^([A-Z_]+)=(.*)$/.exec(line);
  if (match) env[match[1]] = match[2].trim().replace(/^(["'])(.*)\1$/, "$2");
}

let failed = 0;
for (const name of wanted) {
  if (!env[name]) {
    console.log(`${name}: empty in .env.local, skipped`);
    failed++;
    continue;
  }
  // The value goes through standard input, so it never appears in a command line.
  const result = spawnSync(`npx -y vercel@latest env add ${name} production --force`, {
    shell: true, input: env[name], encoding: "utf8",
  });
  console.log(`${name}: ${result.status === 0 ? "added" : "FAILED"}`);
  if (result.status !== 0) {
    failed++;
    console.log(result.stderr.split(env[name]).join("[hidden]").slice(-300));
  }
}
console.log(failed ? `${failed} setting(s) not added.` : "All settings added. Now tell Claude to deploy.");
process.exitCode = failed ? 1 : 0;
