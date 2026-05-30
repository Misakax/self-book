#!/usr/bin/env node
import fs from "node:fs";
import path from "node:path";

const checks = [];

function ok(name, detail) {
  checks.push({ name, ok: true, detail });
}

function fail(name, detail) {
  checks.push({ name, ok: false, detail });
}

function hasFile(p) {
  return fs.existsSync(path.join(process.cwd(), p));
}

function read(p) {
  return fs.readFileSync(path.join(process.cwd(), p), "utf8");
}

function checkFile(name, p) {
  if (hasFile(p)) ok(name, `found ${p}`);
  else fail(name, `missing ${p}`);
}

function checkContains(name, p, tokens) {
  if (!hasFile(p)) {
    fail(name, `missing ${p}`);
    return;
  }
  const text = read(p);
  const miss = tokens.filter((t) => !text.includes(t));
  if (miss.length === 0) ok(name, `${p} contains required tokens`);
  else fail(name, `${p} missing tokens: ${miss.join(", ")}`);
}

// 1) 基础网站结构
checkFile("Home page exists", "src/app/page.tsx");
checkFile("Section list page exists", "src/app/[section]/page.tsx");
checkFile("Article detail page exists", "src/app/[section]/[slug]/page.tsx");

// 2) 四个板块
checkContains(
  "Four sections configured",
  "src/lib/content.ts",
  ["essays", "photos", "diary", "skills", "过往随笔", "照片存储", "日记存储", "技能文章"],
);

// 3) 每板块有示例内容
checkFile("Essays content exists", "content/essays/system-thinking.md");
checkFile("Photos content exists", "content/photos/spring-valley.md");
checkFile("Diary content exists", "content/diary/public-start.md");
checkFile("Skills content exists", "content/skills/sop-writing.md");

// 4) 存储能力
checkFile("R2 upload API exists", "src/app/api/r2-upload/route.ts");
checkFile("Web upload tool exists", "src/app/tools/upload/page.tsx");
checkFile("CLI upload tool exists", "scripts/upload-r2.mjs");
checkContains("R2 env template exists", ".env.example", ["R2_PUBLIC_URL", "R2_BUCKET_NAME", "R2_ACCOUNT_ID"]);

// 5) 持续写作能力
checkFile("Compose tool exists", "src/app/tools/compose/page.tsx");
checkFile("New post generator exists", "scripts/new-post.mjs");
checkContains("README includes compose/upload guidance", "README.md", ["/tools/compose", "/tools/upload", "new:post"]);

// 6) 日记公开/私密规则
checkContains("Diary visibility rule implemented", "src/lib/content.ts", [
  'section === "diary" ? entry.category === "public" : true',
  'section === "diary" && entry.category === "private"',
]);
checkFile("Private diary sample exists", "content/diary/private-sample.md");

// 7) 调研与开源参考
checkFile("Reference research doc exists", "REFERENCE-BLOG-STARTERS.md");
checkContains("Reference doc includes mainstream options", "REFERENCE-BLOG-STARTERS.md", ["Next.js", "Astro", "Hugo", "Ghost"]);

// 8) 部署可达路径
checkFile("Cloudflare deployment guide exists", "DEPLOY-CLOUDFLARE-PAGES.md");
checkContains("Deploy guide includes pages.dev", "DEPLOY-CLOUDFLARE-PAGES.md", ["pages.dev", "Connect to Git"]);
checkFile("CI workflow exists", ".github/workflows/ci.yml");

const failed = checks.filter((c) => !c.ok);
for (const c of checks) {
  console.log(`${c.ok ? "[PASS]" : "[FAIL]"} ${c.name} - ${c.detail}`);
}

if (failed.length > 0) {
  console.error(`\n[objective:audit] ${failed.length} checks failed.`);
  process.exit(1);
}

console.log("\n[objective:audit] All local objective checks passed.");
console.log("[objective:audit] Remaining external step: deploy in Cloudflare Pages to get live *.pages.dev URL.");
