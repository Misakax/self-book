#!/usr/bin/env node

const base = process.argv[2];

if (!base) {
  console.error("Usage: npm run check:live -- https://your-project.pages.dev");
  process.exit(1);
}

const normalized = base.replace(/\/$/, "");

const checks = [
  { path: "/", must: ["我的个人博客空间", "过往随笔", "上传工具", "写作助手"] },
  { path: "/essays", must: ["过往随笔"] },
  { path: "/photos", must: ["照片存储"] },
  { path: "/diary", must: ["日记存储", "公开日记"] },
  { path: "/skills", must: ["技能文章"] },
  { path: "/tools/upload", must: ["R2 上传工具"] },
  { path: "/tools/compose", must: ["在线写作助手"] },
];

async function safeFetch(url) {
  try {
    const res = await fetch(url, { redirect: "follow" });
    return res;
  } catch (err) {
    const msg = err instanceof Error ? err.message : String(err);
    throw new Error(`Network error while requesting ${url}: ${msg}`);
  }
}

async function run() {
  for (const item of checks) {
    const url = `${normalized}${item.path}`;
    const res = await safeFetch(url);
    if (!res.ok) {
      throw new Error(`${item.path} returned ${res.status}`);
    }
    const html = await res.text();
    for (const token of item.must) {
      if (!html.includes(token)) {
        throw new Error(`${item.path} missing token: ${token}`);
      }
    }
    console.log(`[PASS] ${item.path}`);
  }

  const privateRes = await safeFetch(`${normalized}/diary/private-sample`);
  if (privateRes.status !== 404) {
    throw new Error(`/diary/private-sample expected 404, got ${privateRes.status}`);
  }
  console.log("[PASS] /diary/private-sample returns 404");

  console.log("\n[check:live] All checks passed.");
}

run().catch((err) => {
  console.error(`[check:live] Failed: ${err.message}`);
  console.error("[check:live] Tips:");
  console.error("1) Verify URL is accessible in your local browser");
  console.error("2) If using workers.dev redirect, ensure BLOG_URL is set and worker redeployed");
  console.error("3) Retry with pages.dev direct URL to isolate redirect issues");
  process.exit(1);
});
