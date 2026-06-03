"use client";

import { useRouter } from "next/navigation";
import { signOut } from "@/lib/actions/sign-out";

export function SignOutButton() {
  const router = useRouter();

  return (
    <button
      onClick={async () => {
        await signOut();
        router.push("/");
      }}
      className="rounded-lg border border-border bg-background px-4 py-2 text-sm font-bold text-foreground transition-colors hover:bg-secondary"
    >
      Sign out
    </button>
  );
}
