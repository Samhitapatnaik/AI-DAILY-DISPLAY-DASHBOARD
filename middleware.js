import { NextResponse } from "next/server";

export function middleware(request) {
  const token = request.cookies.get("token")?.value;

  if (!token) {
    return NextResponse.redirect(new URL("/login", request.url));
  }

  return NextResponse.next();
}

export const config = {
  matcher: [
    "/dashboard/:path*",
    "/integrations/:path*",
    "/alerts/:path*",
    "/agent/:path*",
    "/briefing/:path*",
    "/settings/:path*",
  ],
};

/* 

/dashboard
    ↓
cookie lo token undha?
    ↓
 NO → /login
 YES → allow
*/