#!/usr/bin/env node

const required = [
  "R2_PUBLIC_URL",
  "R2_BUCKET_NAME",
  "R2_ACCOUNT_ID",
  "R2_ACCESS_KEY_ID",
  "R2_SECRET_ACCESS_KEY",
];

const missing = required.filter((k) => !process.env[k]);

if (missing.length > 0) {
  console.error("[predeploy] Missing env vars:");
  for (const name of missing) {
    console.error(`- ${name}`);
  }
  process.exit(1);
}

console.log("[predeploy] Env check passed.");
console.log("[predeploy] Next step: run `npm run build` and deploy via Cloudflare Pages Git integration.");
