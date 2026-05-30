import type { NextRequest } from "next/server";
import { NextResponse } from "next/server";

export const runtime = "edge";

// Future hook: enforce auth for private diary content in phase 2.
export function proxy(request: NextRequest) {
  void request;
  return NextResponse.next();
}

export const config = {
  matcher: ["/diary/:path*"],
};
