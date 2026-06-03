import {
  ArrowRight,
  BrainCircuit,
  Check,
  Command,
  DatabaseZap,
  Fingerprint,
  ImagePlus,
  LockKeyhole,
  Search,
  Sparkles,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import { Navbar } from "@/components/navbar";

const featureCards = [
  {
    icon: DatabaseZap,
    eyebrow: "Fast capture",
    title: "Drop every thread of context before it disappears.",
    description:
      "Write ideas, debugging notes, architecture decisions, and research fragments in a private workspace that stays out of your way.",
  },
  {
    icon: Sparkles,
    eyebrow: "AI organization",
    title: "Clean titles, summaries, and tags without rewriting your notes.",
    description:
      "MindBase turns messy working notes into structured knowledge while preserving your original thinking.",
  },
  {
    icon: Search,
    eyebrow: "Semantic recall",
    title: "Find the note you meant, not just the words you typed.",
    description:
      "Search by meaning with embeddings and a command-palette flow designed for engineers who move fast.",
  },
];

const workflowSteps = [
  "Capture a raw thought, snippet, decision, or reference image.",
  "Let autosave protect the flow while tags keep the vault navigable.",
  "Run Auto-organize when the note is ready for a title, summary, and tags.",
  "Return later with filters or semantic search when exact wording is gone.",
];

export default function Home() {
  return (
    <main className="min-h-screen overflow-hidden bg-background text-foreground">
      <div className="pointer-events-none fixed inset-0 overflow-hidden">
        <div className="absolute left-1/2 top-[-18rem] h-[42rem] w-[42rem] -translate-x-1/2 rounded-full bg-primary/5 blur-3xl" />
        <div className="absolute right-[-16rem] top-1/4 h-[36rem] w-[36rem] rounded-full bg-ring/20 blur-3xl" />
        <div className="absolute bottom-[-20rem] left-[-14rem] h-[40rem] w-[40rem] rounded-full bg-destructive/10 blur-3xl" />
        <div className="absolute inset-0 bg-[linear-gradient(to_right,hsl(var(--border))_1px,transparent_1px),linear-gradient(to_bottom,hsl(var(--border))_1px,transparent_1px)] bg-[size:48px_48px] opacity-30" />
      </div>

      <div className="relative mx-auto flex w-full max-w-7xl flex-col px-4 py-4 sm:px-6 lg:px-8">
        <Navbar />

        <section id="top" className="grid min-h-[calc(100vh-6rem)] items-center gap-12 py-16 lg:grid-cols-[1.05fr_0.95fr] lg:py-24">
          <div className="max-w-3xl">
            <Badge variant="secondary" className="mb-8 gap-2 px-3 py-2 text-sm font-bold">
              <Fingerprint className="h-4 w-4 text-ring" aria-hidden="true" />
              Private by default. Built for engineers.
            </Badge>

            <h1 className="max-w-4xl text-6xl font-black leading-[0.88] tracking-[-0.075em] sm:text-7xl lg:text-8xl">
              Your engineering context, finally retrievable.
            </h1>

            <p className="mt-7 max-w-2xl text-lg font-medium leading-8 text-muted-foreground sm:text-xl">
              MindBase is a private AI note vault for capturing ideas, research, decisions, snippets, and debugging trails, then resurfacing them later by meaning instead of exact keywords.
            </p>

            <div className="mt-9 flex flex-col gap-3 sm:flex-row">
              <Button asChild size="lg" className="gap-2">
                <a href="/signup">
                  Build your vault
                  <ArrowRight className="h-5 w-5" aria-hidden="true" />
                </a>
              </Button>
              <Button asChild variant="outline" size="lg">
                <a href="#features">See how it works</a>
              </Button>
            </div>

            <div className="mt-10 grid max-w-xl grid-cols-3 gap-3 text-xs font-bold uppercase tracking-[0.2em] text-muted-foreground">
              {["Autosave", "AI tags", "Cmd+K"].map((label) => (
                <Badge key={label} variant="outline" className="justify-center rounded-2xl border-ring/20 bg-ring/5 py-3 text-xs">
                  {label}
                </Badge>
              ))}
            </div>
          </div>

          <div className="relative mx-auto w-full max-w-xl lg:max-w-none">
            <div className="absolute -inset-4 rounded-[2.5rem] bg-primary/10 blur-2xl" />
            <Card className="relative rotate-1 rounded-[2.25rem] p-4 shadow-2xl ring-0">
              <CardContent className="rounded-[1.6rem] border border-border bg-muted/50 p-4 px-0">
                <div className="mb-5 flex items-center justify-between border-b border-border pb-4">
                  <div>
                    <p className="font-mono text-xs uppercase tracking-[0.3em] text-ring">vault://runtime</p>
                    <h2 className="mt-2 text-xl font-black tracking-[-0.04em]">Auth bug investigation</h2>
                  </div>
                  <Badge variant="default" className="bg-ring text-white px-3 py-1">Saved</Badge>
                </div>

                <div className="space-y-4">
                  <div className="rounded-2xl border border-border bg-muted/30 p-4">
                    <p className="font-mono text-sm leading-7 text-muted-foreground">
                      The redirect loop only happens after token refresh. Check middleware matcher and stale cookie path before touching auth provider config.
                    </p>
                  </div>

                  <div className="grid gap-3 sm:grid-cols-2">
                    <div className="rounded-2xl border border-ring/20 bg-ring/5 p-4">
                      <div className="mb-3 flex items-center gap-2 text-sm font-black text-ring">
                        <Sparkles className="h-4 w-4" aria-hidden="true" />
                        AI summary
                      </div>
                      <p className="text-sm leading-6 text-muted-foreground">
                        Refresh-cookie mismatch is likely causing authenticated users to re-enter the login flow.
                      </p>
                    </div>
                    <div className="rounded-2xl border border-ring/20 bg-ring/5 p-4">
                      <div className="mb-3 flex items-center gap-2 text-sm font-black text-ring">
                        <Command className="h-4 w-4" aria-hidden="true" />
                        Semantic hit
                      </div>
                      <p className="text-sm leading-6 text-muted-foreground">
                        &ldquo;why does login bounce?&rdquo; matched this note with 91% relevance.
                      </p>
                    </div>
                  </div>

                  <div className="flex flex-wrap gap-2">
                    {['auth', 'middleware', 'cookies', 'debugging'].map((tag) => (
                      <Badge key={tag} variant="outline" className="rounded-full bg-muted/20 px-3 py-1.5 text-xs font-bold text-muted-foreground">
                        #{tag}
                      </Badge>
                    ))}
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        </section>

        <section id="features" className="py-16 sm:py-24">
          <div className="mb-10 max-w-2xl">
            <p className="font-mono text-sm font-bold uppercase tracking-[0.35em] text-ring">Core loop</p>
            <h2 className="mt-4 text-4xl font-black tracking-[-0.06em] sm:text-5xl">
              Capture first. Organize later. Recall when it matters.
            </h2>
          </div>

          <div className="grid gap-4 lg:grid-cols-3">
            {featureCards.map((feature, index) => {
              const Icon = feature.icon;
              return (
                <Card key={feature.title} className="group rounded-[2rem] ring-0 p-6 shadow-sm transition-transform hover:-translate-y-1">
                  <div className="mb-12 flex items-center justify-between">
                    <Badge variant="default" className="bg-ring px-3 py-1 text-xs font-black uppercase tracking-[0.2em] text-white">
                      0{index + 1}
                    </Badge>
                    <span className="flex h-12 w-12 items-center justify-center rounded-2xl border border-border bg-ring/10 text-ring transition-transform group-hover:rotate-6">
                      <Icon className="h-5 w-5" aria-hidden="true" />
                    </span>
                  </div>
                  <p className="mb-3 text-sm font-black uppercase tracking-[0.25em] text-muted-foreground">{feature.eyebrow}</p>
                  <h3 className="text-2xl font-black leading-tight tracking-[-0.045em]">{feature.title}</h3>
                  <p className="mt-5 text-base font-medium leading-7 text-muted-foreground">{feature.description}</p>
                </Card>
              );
            })}
          </div>
        </section>

        <section id="workflow" className="grid gap-6 py-16 sm:py-24 lg:grid-cols-[0.85fr_1.15fr]">
          <Card className="rounded-[2rem] bg-secondary p-8 shadow-sm ring-0">
            <LockKeyhole className="h-8 w-8 text-ring" aria-hidden="true" />
            <h2 className="mt-8 text-4xl font-black leading-none tracking-[-0.06em] sm:text-5xl">
              A private vault, not another public workspace.
            </h2>
            <p className="mt-6 text-lg font-semibold leading-8 text-muted-foreground">
              MindBase is intentionally personal: authentication, per-user isolation, and a clean interface for the notes that help you think through software.
            </p>
          </Card>

          <Card className="rounded-[2rem] p-6 shadow-sm ring-0 sm:p-8">
            <div className="mb-8 flex items-center gap-3">
              <span className="flex h-11 w-11 items-center justify-center rounded-2xl bg-ring text-primary-foreground">
                <Command className="h-5 w-5" aria-hidden="true" />
              </span>
              <div>
                <p className="font-mono text-xs font-bold uppercase tracking-[0.3em] text-ring">Primary flow</p>
                <h3 className="text-2xl font-black tracking-[-0.04em]">From messy thought to searchable memory</h3>
              </div>
            </div>

            <ol className="space-y-4">
              {workflowSteps.map((step, index) => (
                <li key={step} className="flex gap-4 rounded-2xl border border-border bg-secondary/30 p-4">
                  <Badge variant="default" className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-ring p-0 text-xs font-black text-white">
                    {index + 1}
                  </Badge>
                  <p className="font-semibold leading-7 text-muted-foreground">{step}</p>
                </li>
              ))}
            </ol>
          </Card>
        </section>

        <section className="py-16 sm:py-24">
          <Card className="grid overflow-hidden rounded-[2.25rem] shadow-2xl ring-0 lg:grid-cols-3">
            <CardContent className="border-b border-border p-8 lg:border-b-0 lg:border-r">
              <ImagePlus className="h-8 w-8 text-ring" aria-hidden="true" />
              <h3 className="mt-8 text-3xl font-black tracking-[-0.05em]">Images belong next to the thought.</h3>
              <p className="mt-4 font-medium leading-7 text-muted-foreground">
                Attach screenshots, diagrams, and reference material so technical notes keep their evidence close.
              </p>
            </CardContent>
            <CardContent className="border-b border-border p-8 lg:border-b-0 lg:border-r">
              <BrainCircuit className="h-8 w-8 text-ring" aria-hidden="true" />
              <h3 className="mt-8 text-3xl font-black tracking-[-0.05em]">AI stays in the margins.</h3>
              <p className="mt-4 font-medium leading-7 text-muted-foreground">
                Organization is optional and constrained: better metadata, not a bot that rewrites your thinking.
              </p>
            </CardContent>
            <CardContent className="p-8">
              <Check className="h-8 w-8 text-ring" aria-hidden="true" />
              <h3 className="mt-8 text-3xl font-black tracking-[-0.05em]">Built for one serious user.</h3>
              <p className="mt-4 font-medium leading-7 text-muted-foreground">
                No team noise, billing distractions, or project-management sprawl. Just your knowledge, retrievable.
              </p>
            </CardContent>
          </Card>
        </section>

        <section id="contact" className="py-16 sm:py-24">
          <div className="relative rounded-[2.5rem] bg-card p-8 text-card-foreground border border-border shadow-sm sm:p-12 lg:p-16">
            <div className="absolute right-[-8rem] top-[-8rem] h-72 w-72 rounded-full bg-ring/10 blur-3xl" />
            <div className="relative grid gap-10 lg:grid-cols-[1fr_0.8fr] lg:items-end">
              <div>
                <p className="font-mono text-sm font-bold uppercase tracking-[0.35em] text-ring">Contact</p>
                <h2 className="mt-4 max-w-3xl text-5xl font-black leading-none tracking-[-0.07em] sm:text-6xl">
                  Building a second brain for builders.
                </h2>
                <p className="mt-6 max-w-2xl text-lg font-semibold leading-8 text-muted-foreground">
                  Want early access, have feedback, or want to shape the note vault you would actually use while building software?
                </p>
              </div>
              <div className="flex flex-col gap-3 sm:flex-row lg:flex-col">
                <Button asChild variant="default" size="lg" className="gap-2 bg-ring text-white hover:bg-ring/90">
                  <a href="mailto:hello@mindbase.dev">
                    Contact us
                    <ArrowRight className="h-5 w-5" aria-hidden="true" />
                  </a>
                </Button>
                <Button asChild variant="outline" size="lg">
                  <a href="/signup">Join the waitlist</a>
                </Button>
              </div>
            </div>
          </div>
        </section>

        <footer className="border-t border-border py-10">
          <div className="flex flex-col gap-6 md:flex-row md:items-center md:justify-between">
            <div className="flex items-center gap-3">
              <span className="flex h-10 w-10 items-center justify-center rounded-2xl bg-primary text-primary-foreground">
                <BrainCircuit className="h-5 w-5" aria-hidden="true" />
              </span>
              <div>
                <p className="font-black tracking-[-0.04em]">MindBase</p>
                <p className="text-sm font-medium text-muted-foreground">Private AI notes for engineers.</p>
              </div>
            </div>
            <div className="flex flex-wrap gap-4 text-sm font-bold text-muted-foreground">
              <a href="#features" className="hover:text-foreground">Features</a>
              <a href="#workflow" className="hover:text-foreground">Workflow</a>
              <a href="mailto:hello@mindbase.dev" className="hover:text-foreground">Contact</a>
              <span>(c) 2026 MindBase</span>
            </div>
          </div>
        </footer>
      </div>
    </main>
  );
}
