"use server";

import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { createServerClient } from "@insforge/sdk/ssr";

export async function initiateOAuth(provider: string) {
  const client = createServerClient();
  const redirectTo = new URL(
    "/api/auth/callback",
    process.env.NEXT_PUBLIC_APP_URL,
  ).toString();

  const { data, error } = await client.auth.signInWithOAuth({
    provider,
    redirectTo,
    skipBrowserRedirect: true,
  });

  if (error || !data.url || !data.codeVerifier) {
    throw new Error(error?.message ?? "OAuth init failed");
  }

  const cookieStore = await cookies();
  cookieStore.set("insforge_code_verifier", data.codeVerifier, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: 600,
  });

  redirect(data.url);
}
