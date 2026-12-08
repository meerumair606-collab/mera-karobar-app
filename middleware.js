import { NextResponse } from "next/server";
import { getSession } from "@/lib/auth";

export const config = {
  matcher: ["/dashboard/:path*"],
};

export const runtime = "nodejs";

export async function middleware(request) {
  const session = await getSession();

  if (!session) {
    return NextResponse.redirect(new URL("/login", request.url));
  }

  return NextResponse.next();
}
