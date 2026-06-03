import { NextResponse } from "next/server";
import { createServerClient } from "@insforge/sdk/ssr";

export async function POST(request: Request) {
  const client = createServerClient();
  const body = await request.json();

  if (body.action === "send-reset") {
    const { error } = await client.auth.sendResetPasswordEmail(body);
    if (error) {
      return Response.json(
        { error: error.error, message: error.message },
        { status: error.statusCode ?? 400 },
      );
    }
    return NextResponse.json({ sent: true });
  }

  if (body.action === "exchange-token") {
    const { data, error } = await client.auth.exchangeResetPasswordToken(body);
    if (error || !data?.token) {
      return Response.json(
        { error: error?.error ?? "exchange_failed", message: error?.message ?? "Failed to exchange token" },
        { status: error?.statusCode ?? 400 },
      );
    }
    return NextResponse.json({ token: data.token });
  }

  if (body.action === "reset-password") {
    const { error } = await client.auth.resetPassword(body);
    if (error) {
      return Response.json(
        { error: error.error, message: error.message },
        { status: error.statusCode ?? 400 },
      );
    }
    return NextResponse.json({ success: true });
  }

  return Response.json({ error: "unknown_action" }, { status: 400 });
}
