#!/usr/bin/env node
import { execSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";

const steps = [
  { name: "Objective Audit", cmd: "npm run audit:objective" },
  { name: "Predeploy Verify", cmd: "npm run verify:release" },
  { name: "Smoke Test", cmd: "npm run test:smoke" },
];

const results = [];
const startedAt = new Date();

for (const step of steps) {
  const t0 = Date.now();
  try {
    console.log(`\n[acceptance] ${step.name}...`);
    execSync(step.cmd, { stdio: "inherit" });
    results.push({ name: step.name, ok: true, ms: Date.now() - t0 });
  } catch (error) {
    results.push({ name: step.name, ok: false, ms: Date.now() - t0, error: String(error) });
    break;
  }
}

const allPassed = results.length === steps.length && results.every((r) => r.ok);
const reportLines = [
  "# Acceptance Report",
  "",
  `- Generated at: ${new Date().toISOString()}`,
  `- Started at: ${startedAt.toISOString()}`,
  `- Project: selfbook`,
  `- Result: ${allPassed ? "PASS" : "FAIL"}`,
  "",
  "## Checks",
  "",
  ...results.map((r) => `- ${r.ok ? "PASS" : "FAIL"} ${r.name} (${r.ms}ms)`),
  "",
  "## Remaining External Step",
  "",
  "- Deploy repository in Cloudflare Pages Dashboard to obtain live `*.pages.dev` URL.",
  "",
];

const reportPath = path.join(process.cwd(), "reports", "acceptance-report.md");
fs.writeFileSync(reportPath, reportLines.join("\n"), "utf8");

console.log(`\n[acceptance] Report written: ${reportPath}`);

if (!allPassed) {
  process.exit(1);
}
