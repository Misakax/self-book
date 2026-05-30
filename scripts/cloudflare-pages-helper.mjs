#!/usr/bin/env node

/**
 * Cloudflare Pages helper
 *
 * Modes:
 * - create-project: create pages project if missing
 * - sync-env: push R2 env vars into production + preview configs
 * - check-project: print project summary
 *
 * Required env:
 * - CLOUDFLARE_API_TOKEN
 * - CLOUDFLARE_ACCOUNT_ID
 * - CLOUDFLARE_PAGES_PROJECT
 *
 * Optional env:
 * - CLOUDFLARE_PRODUCTION_BRANCH (default: main)
 */

const API_BASE = "https://api.cloudflare.com/client/v4";

function required(name) {
  const v = process.env[name];
  if (!v) {
    throw new Error(`Missing env: ${name}`);
  }
  return v;
}

function getMode() {
  const mode = process.argv[2];
  if (!mode || !["create-project", "sync-env", "check-project"].includes(mode)) {
    throw new Error("Usage: node scripts/cloudflare-pages-helper.mjs <create-project|sync-env|check-project>");
  }
  return mode;
}

function headers(token) {
  return {
    Authorization: `Bearer ${token}`,
    "Content-Type": "application/json",
  };
}

async function cfFetch(path, init = {}) {
  const res = await fetch(`${API_BASE}${path}`, init);
  const data = await res.json();
  if (!res.ok || data.success === false) {
    const msg = data?.errors?.map((e) => e.message).join("; ") || `${res.status} ${res.statusText}`;
    throw new Error(msg);
  }
  return data.result;
}

async function getProject(accountId, token, projectName) {
  return cfFetch(`/accounts/${accountId}/pages/projects/${projectName}`, {
    method: "GET",
    headers: headers(token),
  });
}

async function createProject(accountId, token, projectName, productionBranch) {
  return cfFetch(`/accounts/${accountId}/pages/projects`, {
    method: "POST",
    headers: headers(token),
    body: JSON.stringify({
      name: projectName,
      production_branch: productionBranch,
      build_config: {
        build_command: "npm run build",
      },
    }),
  });
}

function buildEnvConfig() {
  const vars = {
    R2_PUBLIC_URL: required("R2_PUBLIC_URL"),
    R2_BUCKET_NAME: required("R2_BUCKET_NAME"),
    R2_ACCOUNT_ID: required("R2_ACCOUNT_ID"),
    R2_ACCESS_KEY_ID: required("R2_ACCESS_KEY_ID"),
    R2_SECRET_ACCESS_KEY: required("R2_SECRET_ACCESS_KEY"),
  };

  const envVars = {};
  for (const [k, v] of Object.entries(vars)) {
    const type = k.includes("SECRET") || k.includes("ACCESS_KEY") ? "secret_text" : "plain_text";
    envVars[k] = { type, value: v };
  }
  return envVars;
}

async function syncEnv(accountId, token, projectName) {
  const envVars = buildEnvConfig();
  return cfFetch(`/accounts/${accountId}/pages/projects/${projectName}`, {
    method: "PATCH",
    headers: headers(token),
    body: JSON.stringify({
      deployment_configs: {
        production: { env_vars: envVars },
        preview: { env_vars: envVars },
      },
    }),
  });
}

async function main() {
  const mode = getMode();
  const token = required("CLOUDFLARE_API_TOKEN");
  const accountId = required("CLOUDFLARE_ACCOUNT_ID");
  const projectName = required("CLOUDFLARE_PAGES_PROJECT");
  const productionBranch = process.env.CLOUDFLARE_PRODUCTION_BRANCH || "main";

  if (mode === "create-project") {
    try {
      const existing = await getProject(accountId, token, projectName);
      console.log(`[cf-pages] Project already exists: ${existing.name}`);
      console.log(`[cf-pages] URL: https://${existing.subdomain || `${projectName}.pages.dev`}`);
      return;
    } catch {
      const created = await createProject(accountId, token, projectName, productionBranch);
      console.log(`[cf-pages] Created project: ${created.name}`);
      console.log(`[cf-pages] URL: https://${created.subdomain || `${projectName}.pages.dev`}`);
      console.log("[cf-pages] Next: connect Git repo in Dashboard if not already linked.");
      return;
    }
  }

  if (mode === "sync-env") {
    const updated = await syncEnv(accountId, token, projectName);
    console.log(`[cf-pages] Env vars synced for project: ${updated.name}`);
    return;
  }

  const project = await getProject(accountId, token, projectName);
  console.log(`[cf-pages] Project: ${project.name}`);
  console.log(`[cf-pages] Subdomain: ${project.subdomain}`);
  console.log(`[cf-pages] Production branch: ${project.production_branch}`);
}

main().catch((err) => {
  console.error(`[cf-pages] Failed: ${err.message}`);
  process.exit(1);
});
