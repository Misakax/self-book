import { NextResponse } from "next/server";

export const runtime = "edge";

export async function POST() {
  return NextResponse.json(
    {
      error:
        "Cloudflare Pages edge mode does not support this direct upload route in current setup. Please use CLI upload: npm run r2:upload -- --file <path> --key <assets/name>",
    },
    { status: 501 },
  );
}
