"use server";

import { cookies } from "next/headers";
import { createServerClient } from "@insforge/sdk/ssr";

export async function signOut() {
  const client = createServerClient();
  await client.auth.signOut();

  const cookieStore = await cookies();
  cookieStore.delete("insforge_access_token");
  cookieStore.delete("insforge_refresh_token");
}
