import { cookies } from "next/headers";
import { createServerClient, setAuthCookies } from "@insforge/sdk/ssr";

export async function createInsForgeServerClient() {
  return createServerClient({
    cookies: await cookies(),
  });
}

export { setAuthCookies };
