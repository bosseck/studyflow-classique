import { NextResponse, type NextRequest } from "next/server";

const PROFILE_COOKIE = "sf_classique_profile";

export function proxy(request: NextRequest) {
  const hasProfile = Boolean(request.cookies.get(PROFILE_COOKIE)?.value);
  if (hasProfile) {
    return NextResponse.next();
  }

  return NextResponse.redirect(new URL("/onboarding", request.url));
}

export const config = {
  matcher: [
    "/((?!api|_next/static|_next/image|onboarding|icon\\.png|logo\\.png|favicon\\.ico).*)",
  ],
};
