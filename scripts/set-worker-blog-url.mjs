#!/usr/bin/env node
import fs from "node:fs";
import path from "node:path";

const input = process.argv[2]?.trim();
if (!input) {
  console.error("Usage: npm run worker:set-blog -- https://your-blog.pages.dev");
  process.exit(1);
}

let url;
try {
  url = new URL(input);
} catch {
  console.error("[worker:set-blog] Invalid URL");
  process.exit(1);
}

if (url.protocol !== "https:") {
  console.error("[worker:set-blog] URL must use https");
  process.exit(1);
}

const filePath = path.join(process.cwd(), "wrangler.redirect.toml");
if (!fs.existsSync(filePath)) {
  console.error("[worker:set-blog] Missing wrangler.redirect.toml");
  process.exit(1);
}

const original = fs.readFileSync(filePath, "utf8");
let updated;
if (/^BLOG_URL\s*=\s*".*"/m.test(original)) {
  updated = original.replace(/^BLOG_URL\s*=\s*".*"/m, `BLOG_URL = "${url.origin}"`);
} else {
  updated = `${original.trimEnd()}\nBLOG_URL = "${url.origin}"\n`;
}

fs.writeFileSync(filePath, updated, "utf8");
console.log(`[worker:set-blog] BLOG_URL set to ${url.origin}`);
console.log("[worker:set-blog] Next: npm run worker:deploy:redirect");
