import { NextResponse, type NextRequest } from "next/server";

const PROTECTED = [
  "/dashboard",
  "/onboarding",
  "/discover",
  "/roadmap",
  "/learn",
  "/showcase",
  "/opportunities",
  "/identity",
  "/jobs",
];

export function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;
  const isProtected = PROTECTED.some((path) => pathname === path || pathname.startsWith(`${path}/`));
  if (!isProtected) return NextResponse.next();

  const session =
    request.cookies.get("careeros_session_p")?.value ?? request.cookies.get("careeros_session")?.value;
  if (session) return NextResponse.next();

  const url = request.nextUrl.clone();
  url.pathname = "/login";
  url.search = "";
  return NextResponse.redirect(url);
}

export const config = {
  matcher: [
    "/dashboard/:path*",
    "/onboarding/:path*",
    "/discover/:path*",
    "/roadmap/:path*",
    "/learn/:path*",
    "/showcase/:path*",
    "/opportunities/:path*",
    "/identity/:path*",
    "/jobs/:path*",
  ],
};
