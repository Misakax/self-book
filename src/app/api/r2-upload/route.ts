import { randomUUID } from "node:crypto";
import { PutObjectCommand, S3Client } from "@aws-sdk/client-s3";
import { NextResponse } from "next/server";

export const runtime = "nodejs";

function requiredEnv(name: string): string {
  const value = process.env[name];
  if (!value) {
    throw new Error(`Missing env: ${name}`);
  }
  return value;
}

function sanitizeFilename(name: string): string {
  return name.replace(/[^a-zA-Z0-9._-]/g, "-").replace(/-+/g, "-");
}

function detectContentType(file: File): string {
  if (file.type && file.type.trim().length > 0) {
    return file.type;
  }
  return "application/octet-stream";
}

export async function POST(request: Request) {
  try {
    const formData = await request.formData();
    const file = formData.get("file");
    const folder = String(formData.get("folder") ?? "assets").replace(/^\/+|\/+$/g, "");

    if (!(file instanceof File)) {
      return NextResponse.json({ error: "file is required" }, { status: 400 });
    }

    const maxBytes = 25 * 1024 * 1024;
    if (file.size > maxBytes) {
      return NextResponse.json({ error: "file too large (max 25MB in web uploader)" }, { status: 413 });
    }

    const R2_ACCOUNT_ID = requiredEnv("R2_ACCOUNT_ID");
    const R2_ACCESS_KEY_ID = requiredEnv("R2_ACCESS_KEY_ID");
    const R2_SECRET_ACCESS_KEY = requiredEnv("R2_SECRET_ACCESS_KEY");
    const R2_BUCKET_NAME = requiredEnv("R2_BUCKET_NAME");
    const R2_PUBLIC_URL = requiredEnv("R2_PUBLIC_URL").replace(/\/$/, "");

    const client = new S3Client({
      region: "auto",
      endpoint: `https://${R2_ACCOUNT_ID}.r2.cloudflarestorage.com`,
      credentials: {
        accessKeyId: R2_ACCESS_KEY_ID,
        secretAccessKey: R2_SECRET_ACCESS_KEY,
      },
    });

    const extSafe = sanitizeFilename(file.name || "upload.bin");
    const objectKey = `${folder}/${randomUUID()}-${extSafe}`;
    const bytes = Buffer.from(await file.arrayBuffer());

    await client.send(
      new PutObjectCommand({
        Bucket: R2_BUCKET_NAME,
        Key: objectKey,
        Body: bytes,
        ContentType: detectContentType(file),
      }),
    );

    return NextResponse.json({
      ok: true,
      key: objectKey,
      url: `${R2_PUBLIC_URL}/${objectKey}`,
      size: file.size,
    });
  } catch (error) {
    const message = error instanceof Error ? error.message : "upload failed";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
