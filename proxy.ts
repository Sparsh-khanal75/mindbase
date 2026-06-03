import { type NextRequest, NextResponse } from "next/server";
import { updateSession } from "@insforge/sdk/ssr";
import type { CookieStore } from "@insforge/sdk/ssr";

export async function proxy(request: NextRequest) {
  const response = NextResponse.next({ request });

  await updateSession({
    requestCookies: request.cookies as unknown as CookieStore,
    responseCookies: response.cookies as unknown as CookieStore,
  });

  return response;
}
