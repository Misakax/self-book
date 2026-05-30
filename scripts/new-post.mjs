#!/usr/bin/env node
import fs from "node:fs";
import path from "node:path";

const allowedSections = new Set(["essays", "photos", "diary", "skills"]);

function parseArgs(argv) {
  const args = {};
  for (let i = 2; i < argv.length; i += 1) {
    const key = argv[i];
    const val = argv[i + 1];
    if (key?.startsWith("--") && val && !val.startsWith("--")) {
      args[key.slice(2)] = val;
      i += 1;
    }
  }
  return args;
}

function slugify(input) {
  return input
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\u4e00-\u9fa5\s-]/g, "")
    .replace(/\s+/g, "-")
    .replace(/-+/g, "-");
}

const args = parseArgs(process.argv);
const section = args.section;
const title = args.title;
const category = args.category ?? "public";
const status = args.status ?? "draft";

if (!section || !allowedSections.has(section)) {
  console.error("[new-post] Missing or invalid --section. Use: essays|photos|diary|skills");
  process.exit(1);
}

if (!title) {
  console.error("[new-post] Missing --title");
  process.exit(1);
}

const date = new Date().toISOString().slice(0, 10);
const slug = args.slug ?? slugify(title);
const targetDir = path.join(process.cwd(), "content", section);
const targetFile = path.join(targetDir, `${slug}.md`);

if (fs.existsSync(targetFile)) {
  console.error(`[new-post] File already exists: ${targetFile}`);
  process.exit(1);
}

const frontmatter = `---
title: "${title}"
date: "${date}"
summary: "请填写摘要"
coverImage: "https://images.unsplash.com/photo-1499750310107-5fef28a66643?auto=format&fit=crop&w=1200&q=80"
category: "${category}"
tags:
  - 标签
status: "${status}"
assetUrl: ""
---

在这里开始写内容。
`;

fs.mkdirSync(targetDir, { recursive: true });
fs.writeFileSync(targetFile, frontmatter, "utf8");

console.log(`[new-post] Created: ${targetFile}`);
console.log(`[new-post] URL path: /${section}/${slug}`);
