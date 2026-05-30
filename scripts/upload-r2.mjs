#!/usr/bin/env node
import fs from "node:fs";
import path from "node:path";
import { S3Client, PutObjectCommand } from "@aws-sdk/client-s3";
import { lookup as mimeLookup } from "mime-types";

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

const args = parseArgs(process.argv);
const localPath = args.file;
const objectKey = args.key;

if (!localPath || !objectKey) {
  console.error("Usage: npm run r2:upload -- --file <local-path> --key <assets/file.ext>");
  process.exit(1);
}

const {
  R2_ACCOUNT_ID,
  R2_ACCESS_KEY_ID,
  R2_SECRET_ACCESS_KEY,
  R2_BUCKET_NAME,
  R2_PUBLIC_URL,
} = process.env;

for (const envName of [
  "R2_ACCOUNT_ID",
  "R2_ACCESS_KEY_ID",
  "R2_SECRET_ACCESS_KEY",
  "R2_BUCKET_NAME",
  "R2_PUBLIC_URL",
]) {
  if (!process.env[envName]) {
    console.error(`[r2-upload] Missing env: ${envName}`);
    process.exit(1);
  }
}

const abs = path.resolve(process.cwd(), localPath);
if (!fs.existsSync(abs)) {
  console.error(`[r2-upload] File not found: ${abs}`);
  process.exit(1);
}

const body = fs.readFileSync(abs);
const contentType = mimeLookup(abs) || "application/octet-stream";

const client = new S3Client({
  region: "auto",
  endpoint: `https://${R2_ACCOUNT_ID}.r2.cloudflarestorage.com`,
  credentials: {
    accessKeyId: R2_ACCESS_KEY_ID,
    secretAccessKey: R2_SECRET_ACCESS_KEY,
  },
});

await client.send(
  new PutObjectCommand({
    Bucket: R2_BUCKET_NAME,
    Key: objectKey,
    Body: body,
    ContentType: contentType,
  }),
);

const normalized = String(R2_PUBLIC_URL).replace(/\/$/, "");
console.log(`[r2-upload] Uploaded: ${objectKey}`);
console.log(`[r2-upload] Public URL: ${normalized}/${objectKey}`);
