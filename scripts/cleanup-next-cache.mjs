#!/usr/bin/env node
import fs from "node:fs";
import path from "node:path";

const cacheDir = path.join(process.cwd(), ".next-build", "cache");

if (fs.existsSync(cacheDir)) {
  fs.rmSync(cacheDir, { recursive: true, force: true });
  console.log(`[cleanup] Removed ${cacheDir}`);
} else {
  console.log(`[cleanup] Cache not found, skip: ${cacheDir}`);
}
