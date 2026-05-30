#!/usr/bin/env node
import fs from "node:fs";
import path from "node:path";

const cwd = process.cwd();
const examplePath = path.join(cwd, ".env.example");
const localPath = path.join(cwd, ".env.local");

if (!fs.existsSync(examplePath)) {
  console.error("[env:init] Missing .env.example");
  process.exit(1);
}

if (fs.existsSync(localPath)) {
  console.log("[env:init] .env.local already exists, skipped.");
  process.exit(0);
}

const content = fs.readFileSync(examplePath, "utf8");
fs.writeFileSync(localPath, content, "utf8");
console.log("[env:init] Created .env.local from .env.example");
