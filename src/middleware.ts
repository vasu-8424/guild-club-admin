import { NextResponse, type NextRequest } from "next/server";

function hasSupabaseSessionCookie(request: NextRequest): boolean {
  const allCookies = request.cookies.getAll();
  return allCookies.some(
    (c) =>
      c.name.startsWith("sb-") &&
      c.name.includes("-auth-token") &&
      typeof c.value === "string" &&
      c.value.trim().length > 0
  );
}

export async function middleware(request: NextRequest) {
  const response = NextResponse.next({
    request: {
      headers: request.headers,
    },
  });

  const pathname = request.nextUrl.pathname;

  // 1. Static assets & public system routes (bypass auth check completely)
  if (
    pathname.startsWith("/_next") ||
    pathname.startsWith("/api/auth") ||
    pathname.includes(".") ||
    pathname === "/favicon.ico"
  ) {
    return response;
  }

  const isLoginPage = pathname === "/login";
  const isPrivacyPolicy = pathname === "/privacypolicy" || pathname.startsWith("/privacypolicy");
  const isApiRoute = pathname.startsWith("/api");

  // Check session cookies locally (zero external network calls in Edge Middleware -> prevents 504 timeouts)
  const hasTestSession = Boolean(
    request.cookies.get("guildclub_admin_session")?.value ||
      request.cookies.get("sb-test-admin")?.value
  );
  const hasSession = hasTestSession || hasSupabaseSessionCookie(request);

  // 2. Unauthenticated user trying to access protected dashboard pages
  if (!hasSession && !isLoginPage && !isPrivacyPolicy && !isApiRoute) {
    const loginUrl = request.nextUrl.clone();
    loginUrl.pathname = "/login";
    return NextResponse.redirect(loginUrl);
  }

  return response;
}

export const config = {
  matcher: [
    "/((?!_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp)$).*)",
  ],
};
