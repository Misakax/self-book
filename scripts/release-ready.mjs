#!/usr/bin/env node
import fs from "node:fs";
import path from "node:path";
import { execFileSync } from "node:child_process";

const cwd = process.cwd();
const requiredFiles = [
  "src/app/page.tsx",
  "src/lib/content.ts",
  "content/essays/system-thinking.md",
  "content/photos/spring-valley.md",
  "content/diary/public-start.md",
  "content/skills/sop-writing.md",
  "scripts/check-live.mjs",
  "scripts/acceptance-check.mjs",
  ".github/workflows/ci.yml",
  "DEPLOY-CLOUDFLARE-PAGES.md",
];

const envKeys = [
  "R2_PUBLIC_URL",
  "R2_BUCKET_NAME",
  "R2_ACCOUNT_ID",
  "R2_ACCESS_KEY_ID",
  "R2_SECRET_ACCESS_KEY",
  "CLOUDFLARE_API_TOKEN",
  "CLOUDFLARE_ACCOUNT_ID",
  "CLOUDFLARE_PAGES_PROJECT",
];

function exists(p) {
  return fs.existsSync(path.join(cwd, p));
}

function print(title) {
  console.log(`\n=== ${title} ===`);
}

let failed = false;

print("Project Files");
for (const f of requiredFiles) {
  if (exists(f)) console.log(`[PASS] ${f}`);
  else {
    console.log(`[FAIL] ${f}`);
    failed = true;
  }
}

print("Git Status");
try {
  const status = execFileSync("git", ["status", "--porcelain"], {
    cwd,
    encoding: "utf8",
    stdio: ["ignore", "pipe", "pipe"],
  }).trim();
  if (!status) {
    console.log("[PASS] Working tree clean");
  } else {
    console.log("[INFO] Working tree has changes to commit:");
    console.log(status);
  }
} catch (e) {
  const reason = e instanceof Error ? e.message : String(e);
  console.log(`[INFO] Git status unavailable: ${reason}`);
}

print("Environment Variables (.env.local)");
const localEnvPath = path.join(cwd, ".env.local");
let envLocal = "";
if (fs.existsSync(localEnvPath)) envLocal = fs.readFileSync(localEnvPath, "utf8");

for (const key of envKeys) {
  const inProc = Boolean(process.env[key]);
  const inFile = new RegExp(`^${key}=.+$`, "m").test(envLocal);
  if (inProc || inFile) console.log(`[PASS] ${key}`);
  else console.log(`[MISSING] ${key}`);
}

print("Next Commands");
console.log("1) npm run env:init");
console.log("2) Fill .env.local values");
console.log("3) npm run acceptance:check");
console.log('4) git add . && git commit -m "feat: personal blog mvp ready"');
console.log("5) git push");
console.log("6) Cloudflare Dashboard: Workers & Pages -> Create -> Pages -> Connect to Git");
console.log("7) Deploy done: npm run check:live -- https://<your-project>.pages.dev");

if (failed) process.exit(1);
