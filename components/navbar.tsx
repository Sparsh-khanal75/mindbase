"use client";

import { useRouter } from "next/navigation";
import { ModeToggle } from "@/components/mode-toggle";
import { Button } from "@/components/ui/button";
import { ArrowRight, BrainCircuit } from "lucide-react";
import { useAuth } from "@/components/auth/auth-provider";
import { signOut } from "@/lib/actions/sign-out";

const navLinks = [
  { href: "#features", label: "Features" },
  { href: "#workflow", label: "Workflow" },
  { href: "#contact", label: "Contact" },
];

export function Navbar() {
  const { user, loading } = useAuth();
  const router = useRouter();

  return (
    <header className="sticky top-4 z-50 rounded-[1.75rem] border border-border bg-background/80 px-4 py-3 shadow-lg backdrop-blur-xl">
      <nav className="flex items-center justify-between gap-4" aria-label="Main navigation">
        <a href="#top" className="flex items-center gap-3" aria-label="MindBase home">
          <span className="relative flex h-11 w-11 items-center justify-center rounded-2xl border border-border bg-primary text-primary-foreground shadow-lg">
            <BrainCircuit className="h-5 w-5" aria-hidden="true" />
            <span className="absolute -right-1 -top-1 h-3 w-3 rounded-full bg-ring ring-4 ring-background" />
          </span>
          <span className="flex flex-col leading-none">
            <span className="text-base font-black tracking-[-0.04em]">MindBase</span>
            <span className="hidden text-[0.65rem] font-semibold uppercase tracking-[0.28em] text-muted-foreground sm:block">
              Private AI vault
            </span>
          </span>
        </a>

        <div className="hidden rounded-full border border-border bg-secondary/50 px-2 py-1 text-sm font-semibold text-muted-foreground md:flex">
          {navLinks.map((link) => (
            <a
              key={link.href}
              href={link.href}
              className="rounded-full px-4 py-2 transition-colors hover:bg-primary hover:text-primary-foreground"
            >
              {link.label}
            </a>
          ))}
        </div>

        <div className="flex items-center gap-2">
          <ModeToggle />
          {loading ? (
            <div className="h-9 w-20 animate-pulse rounded-md bg-secondary" />
          ) : user ? (
            <div className="flex items-center gap-2">
              <span className="text-sm font-bold text-muted-foreground">{user.name ?? user.email}</span>
              <Button
                variant="ghost"
                size="sm"
                onClick={async () => {
                  await signOut();
                  router.push("/");
                  router.refresh();
                }}
              >
                Sign out
              </Button>
            </div>
          ) : (
            <>
              <Button asChild variant="secondary">
                <a href="/login">Login</a>
              </Button>
              <Button asChild>
                <a href="/signup" className="gap-2">
                  Sign Up
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </a>
              </Button>
            </>
          )}
        </div>
      </nav>
    </header>
  );
}
