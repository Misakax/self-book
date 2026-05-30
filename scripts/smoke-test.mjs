#!/usr/bin/env node
import fs from "node:fs";
import path from "node:path";
import { spawn } from "node:child_process";

const port = 4173;
const base = `http://127.0.0.1:${port}`;

function sleep(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

async function waitForServer(timeoutMs = 30000) {
  const started = Date.now();
  while (Date.now() - started < timeoutMs) {
    try {
      const res = await fetch(base);
      if (res.ok) return;
    } catch {
      // ignore and retry
    }
    await sleep(500);
  }
  throw new Error("Server did not start within timeout");
}

async function assertContains(routePath, expected) {
  const res = await fetch(`${base}${routePath}`);
  if (!res.ok) {
    throw new Error(`GET ${routePath} failed with status ${res.status}`);
  }
  const html = await res.text();
  for (const token of expected) {
    if (!html.includes(token)) {
      throw new Error(`GET ${routePath} missing token: ${token}`);
    }
  }
}

async function run() {
  const buildId = path.join(process.cwd(), ".next", "BUILD_ID");
  if (!fs.existsSync(buildId)) {
    throw new Error("Missing .next/BUILD_ID. Run `npm run build` first.");
  }

  const command = process.platform === "win32" ? "cmd.exe" : "sh";
  const args = process.platform === "win32" ? ["/c", `npm run start -- -p ${port}`] : ["-c", `npm run start -- -p ${port}`];

  const server = spawn(command, args, {
    stdio: "inherit",
  });

  try {
    await waitForServer();

    await assertContains("/", ["我的个人博客空间", "过往随笔", "上传工具", "写作助手"]);
    await assertContains("/essays", ["过往随笔"]);
    await assertContains("/photos", ["照片存储"]);
    await assertContains("/diary", ["日记存储", "公开日记"]);
    await assertContains("/skills", ["技能文章"]);
    await assertContains("/tools/upload", ["R2 上传工具"]);
    await assertContains("/tools/compose", ["在线写作助手"]);

    const privateRes = await fetch(`${base}/diary/private-sample`);
    if (privateRes.status !== 404) {
      throw new Error(`/diary/private-sample should be 404, got ${privateRes.status}`);
    }

    console.log("[smoke] All checks passed.");
  } finally {
    server.kill();
  }
}

run().catch((err) => {
  console.error("[smoke] Failed:", err.message);
  process.exit(1);
});
