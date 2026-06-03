import { NextResponse } from "next/server";
import { createServerClient, setAuthCookies } from "@insforge/sdk/ssr";

export async function POST(request: Request) {
  const client = createServerClient();
  const body = await request.json();
  const { data, error } = await client.auth.signUp(body);

  if (error) {
    return Response.json(
      { error: error.error, message: error.message },
      { status: error.statusCode ?? 400 },
    );
  }

  if (!data) {
    return Response.json(
      { error: "no_data", message: "No data returned" },
      { status: 400 },
    );
  }

  if (data.accessToken) {
    const response = NextResponse.json({ user: data.user, session: true });
    setAuthCookies(response.cookies, {
      accessToken: data.accessToken,
      refreshToken: data.refreshToken,
    });
    return response;
  }

  return NextResponse.json({
    user: data.user,
    requireEmailVerification: data.requireEmailVerification,
  });
}
