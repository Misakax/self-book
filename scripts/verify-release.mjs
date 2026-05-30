#!/usr/bin/env node
import { execSync } from "node:child_process";

const steps = [
  { name: "Predeploy env check", cmd: "npm run predeploy:check" },
  { name: "Lint", cmd: "npm run lint" },
  { name: "Build", cmd: "npm run build" },
];

for (const step of steps) {
  console.log(`\n[verify:release] ${step.name}...`);
  execSync(step.cmd, { stdio: "inherit" });
}

console.log("\n[verify:release] All checks passed. Ready for Cloudflare Pages deployment.");
