import { cookies } from "next/headers";
import { createServerClient } from "@insforge/sdk/ssr";
import { redirect } from "next/navigation";
import { SignOutButton } from "./sign-out-button";
import { NotesWorkspace } from "./notes-workspace";

export default async function DashboardPage() {
  const cookieStore = await cookies();
  const client = createServerClient({ cookies: cookieStore });
  const { data } = await client.auth.getCurrentUser();

  if (!data?.user) {
    redirect("/login");
  }

  return (
    <main className="flex min-h-screen flex-col bg-background">
      <header className="border-b border-border">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-4">
          <div className="flex items-center gap-3">
            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-primary text-primary-foreground text-sm font-black">M</span>
            <span className="text-lg font-black tracking-[-0.04em]">MindBase</span>
          </div>
          <SignOutButton />
        </div>
      </header>

      <NotesWorkspace />
    </main>
  );
}
