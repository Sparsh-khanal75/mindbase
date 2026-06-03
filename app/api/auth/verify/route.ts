import { NextResponse } from "next/server";
import { createServerClient, setAuthCookies } from "@insforge/sdk/ssr";

export async function POST(request: Request) {
  const client = createServerClient();
  const body = await request.json();
  const { data, error } = await client.auth.verifyEmail(body);

  if (error) {
    return Response.json(
      { error: error.error, message: error.message },
      { status: error.statusCode ?? 400 },
    );
  }

  if (data?.accessToken) {
    const response = NextResponse.json({ user: data.user, verified: true });
    setAuthCookies(response.cookies, {
      accessToken: data.accessToken,
      refreshToken: data.refreshToken,
    });
    return response;
  }

  return NextResponse.json({ verified: true });
}
