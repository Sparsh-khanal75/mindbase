"use client";

import { useState, useMemo, useEffect } from "react";
import { useRouter } from "next/navigation";
import { Search, SearchX, Sparkles, ImagePlus, Plus, Trash2, Pencil, Loader2 } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { CommandPalette } from "@/components/notes/command-palette";

interface Note {
  id: string;
  title: string;
  content: string;
  tags: string[];
  summary: string | null;
  createdAt: string;
  updatedAt: string;
  imageCount: number;
}

function formatDate(iso: string) {
  const d = new Date(iso);
  return d.toLocaleDateString("en-US", { month: "short", day: "numeric" });
}

export function NotesWorkspace() {
  const router = useRouter();
  const [search, setSearch] = useState("");
  const [activeTag, setActiveTag] = useState<string | null>(null);
  const [notes, setNotes] = useState<Note[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function load() {
      try {
        const res = await fetch("/api/notes");
        if (!res.ok) throw new Error("Failed to fetch notes");
        const data: Note[] = await res.json();
        setNotes(data);
      } catch {
        setNotes([]);
      } finally {
        setLoading(false);
      }
    }
    load();
  }, []);

  async function handleDelete(e: React.MouseEvent, id: string) {
    e.stopPropagation();
    const confirmed = window.confirm("Delete this note? This cannot be undone.");
    if (!confirmed) return;
    const res = await fetch(`/api/notes/${id}`, { method: "DELETE" });
    if (res.ok) {
      setNotes((prev) => prev.filter((n) => n.id !== id));
    }
  }

  const allTags = useMemo(() => {
    const tagSet = new Set<string>();
    notes.forEach((n) => n.tags.forEach((t) => tagSet.add(t)));
    return [...tagSet].sort();
  }, [notes]);

  const filtered = useMemo(() => {
    return notes.filter((note) => {
      const matchesSearch =
        !search ||
        note.title.toLowerCase().includes(search.toLowerCase()) ||
        note.content.toLowerCase().includes(search.toLowerCase()) ||
        note.tags.some((t) => t.toLowerCase().includes(search.toLowerCase()));
      const matchesTag = !activeTag || note.tags.includes(activeTag);
      return matchesSearch && matchesTag;
    });
  }, [search, activeTag, notes]);

  if (loading) {
    return (
      <div className="mx-auto flex w-full max-w-6xl flex-1 flex-col items-center justify-center px-4 py-20">
        <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
      </div>
    );
  }

  return (
    <div className="mx-auto flex w-full max-w-6xl flex-1 flex-col px-4 py-10">
      <div className="flex items-end justify-between">
        <div>
          <h1 className="text-4xl font-black tracking-[-0.06em]">Notes</h1>
          <p className="mt-1.5 text-sm text-muted-foreground">
            {notes.length} note{notes.length !== 1 ? "s" : ""}
          </p>
        </div>
        <Button asChild className="gap-2">
          <a href="/dashboard/new">
            <Plus className="h-4 w-4" />
            New Note
          </a>
        </Button>
      </div>

      <div className="relative mt-8 max-w-md">
        <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" aria-hidden="true" />
        <input
          type="text"
          placeholder="Search notes by title, content, or tag…"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="w-full rounded-xl border border-border bg-card py-2.5 pl-10 pr-4 text-sm text-foreground placeholder:text-muted-foreground focus:border-ring focus:outline-none focus:ring-2 focus:ring-ring/20"
        />
      </div>

      {notes.length > 0 && (
        <div className="mt-5 flex flex-wrap items-center gap-2">
          <Badge
            variant={activeTag === null ? "default" : "secondary"}
            className="cursor-pointer px-3 py-1.5 text-xs font-bold uppercase tracking-wider"
            onClick={() => setActiveTag(null)}
          >
            All
          </Badge>
          {allTags.map((tag) => (
            <Badge
              key={tag}
              variant={activeTag === tag ? "default" : "secondary"}
              className="cursor-pointer px-3 py-1.5 text-xs font-bold uppercase tracking-wider"
              onClick={() => setActiveTag(tag === activeTag ? null : tag)}
            >
              {tag}
            </Badge>
          ))}
        </div>
      )}

      {filtered.length === 0 ? (
        <div className="mt-20 flex flex-col items-center gap-3 text-center">
          <SearchX className="h-10 w-10 text-muted-foreground" aria-hidden="true" />
          <p className="text-lg font-black tracking-[-0.03em]">
            {search || activeTag ? "No notes found" : "No notes yet"}
          </p>
          <p className="max-w-xs text-sm text-muted-foreground">
            {search || activeTag
              ? "Try a different search or tag filter"
              : "Create your first note to get started"}
          </p>
        </div>
      ) : (
        <div className="mt-8 grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {filtered.map((note) => (
            <div
              key={note.id}
              onClick={() => router.push(`/dashboard/new?id=${note.id}`)}
              className="group relative flex cursor-pointer flex-col rounded-2xl border border-border bg-card p-5 shadow-sm transition-colors hover:bg-secondary/50"
            >
              <div className="absolute right-3 top-3 flex gap-1 opacity-0 transition-all group-hover:opacity-100">
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    router.push(`/dashboard/new?id=${note.id}`);
                  }}
                  className="flex h-7 w-7 items-center justify-center rounded-full text-muted-foreground hover:bg-ring/10 hover:text-ring"
                  title="Edit note"
                >
                  <Pencil className="h-3.5 w-3.5" />
                </button>
                <button
                  onClick={(e) => handleDelete(e, note.id)}
                  className="flex h-7 w-7 items-center justify-center rounded-full text-muted-foreground hover:bg-destructive/10 hover:text-destructive"
                  title="Delete note"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </button>
              </div>
              <div className="flex flex-wrap gap-1.5">
                {note.tags.map((tag) => (
                  <Badge key={tag} variant="outline" className="text-[10px] uppercase tracking-wider">
                    {tag}
                  </Badge>
                ))}
              </div>

              <h3 className="mt-2 line-clamp-2 text-base font-black leading-snug">
                {note.title}
              </h3>

              <p className="mt-1.5 line-clamp-2 text-sm text-muted-foreground">
                {note.content}
              </p>

              {note.summary && (
                <div className="mt-2 flex items-start gap-1.5">
                  <Sparkles className="mt-0.5 h-3.5 w-3.5 shrink-0 text-ring" aria-hidden="true" />
                  <p className="text-xs italic leading-relaxed text-muted-foreground">
                    {note.summary}
                  </p>
                </div>
              )}

              <div className="mt-3 flex items-center justify-between border-t border-border pt-3">
                <span className="font-mono text-xs text-muted-foreground">
                  {formatDate(note.updatedAt)}
                </span>
                {note.imageCount > 0 && (
                  <span className="flex items-center gap-1 font-mono text-xs text-muted-foreground">
                    <ImagePlus className="h-3 w-3" aria-hidden="true" />
                    {note.imageCount}
                  </span>
                )}
              </div>
            </div>
          ))}
        </div>
      )}

      <CommandPalette />
    </div>
  );
}
