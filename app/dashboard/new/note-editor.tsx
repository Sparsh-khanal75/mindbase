"use client";

import { useState, useRef, useEffect, useMemo } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { ArrowLeft, X, Eye, Edit3, Plus, ImagePlus, Loader2, Trash2, Sparkles } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { insforge } from "@/lib/insforge/client";

const knownTags = [
  "architecture",
  "rust",
  "backend",
  "research",
  "snippet",
  "debugging",
  "devops",
  "frontend",
  "design",
  "database",
];

function relativeTime(iso: string) {
  const diff = Date.now() - new Date(iso).getTime();
  const mins = Math.floor(diff / 60000);
  if (mins < 1) return "just now";
  if (mins < 60) return `${mins}m ago`;
  const hours = Math.floor(mins / 60);
  if (hours < 24) return `${hours}h ago`;
  return `${Math.floor(hours / 24)}d ago`;
}

function wordCount(text: string) {
  return text.trim() ? text.trim().split(/\s+/).length : 0;
}

function readingTime(words: number) {
  const min = Math.max(1, Math.round(words / 200));
  return `${min} min read`;
}

function renderMarkdown(text: string) {
  const lines = text.split("\n");
  const elements: React.ReactNode[] = [];
  let inCodeBlock = false;
  let codeBlockLines: string[] = [];

  function flushCodeBlock() {
    if (codeBlockLines.length > 0) {
      elements.push(
        <pre
          key={`code-${elements.length}`}
          className="my-3 overflow-x-auto rounded-xl border border-border bg-muted p-4 text-sm leading-6"
        >
          <code>{codeBlockLines.join("\n")}</code>
        </pre>,
      );
      codeBlockLines = [];
    }
  }

  for (let i = 0; i < lines.length; i++) {
    const line = lines[i];

    if (line.trim().startsWith("```")) {
      if (inCodeBlock) {
        flushCodeBlock();
        inCodeBlock = false;
      } else {
        flushCodeBlock();
        inCodeBlock = true;
      }
      continue;
    }

    if (inCodeBlock) {
      codeBlockLines.push(line);
      continue;
    }

    const trimmed = line.trim();

    if (!trimmed) {
      elements.push(<br key={`br-${i}`} />);
      continue;
    }

    const processed = trimmed
      .replace(/\*\*(.+?)\*\*/g, '<strong class="font-black">$1</strong>')
      .replace(/\*(.+?)\*/g, '<em>$1</em>')
      .replace(/`(.+?)`/g, '<code class="rounded-md bg-muted px-1.5 py-0.5 text-sm font-mono text-ring">$1</code>')
      .replace(
        /\[(.+?)\]\((.+?)\)/g,
        '<a href="$2" class="text-ring underline underline-offset-2" target="_blank" rel="noopener">$1</a>',
      );

    if (trimmed.startsWith("### ")) {
      elements.push(
        <h3
          key={`h3-${i}`}
          className="mt-6 mb-2 text-lg font-black tracking-[-0.03em]"
          dangerouslySetInnerHTML={{ __html: processed.slice(4) }}
        />,
      );
    } else if (trimmed.startsWith("## ")) {
      elements.push(
        <h2
          key={`h2-${i}`}
          className="mt-6 mb-2 text-xl font-black tracking-[-0.04em]"
          dangerouslySetInnerHTML={{ __html: processed.slice(3) }}
        />,
      );
    } else if (trimmed.startsWith("# ")) {
      elements.push(
        <h1
          key={`h1-${i}`}
          className="mt-6 mb-2 text-2xl font-black tracking-[-0.05em]"
          dangerouslySetInnerHTML={{ __html: processed.slice(2) }}
        />,
      );
    } else if (trimmed.startsWith("- ") || trimmed.startsWith("* ")) {
      elements.push(
        <li
          key={`li-${i}`}
          className="ml-5 list-disc text-base leading-8 text-foreground"
          dangerouslySetInnerHTML={{ __html: processed.slice(2) }}
        />,
      );
    } else {
      elements.push(
        <p
          key={`p-${i}`}
          className="text-base leading-8 text-foreground"
          dangerouslySetInnerHTML={{ __html: processed }}
        />,
      );
    }
  }

  flushCodeBlock();
  return elements;
}

interface NoteState {
  title: string;
  content: string;
  tags: string[];
  summary: string | null;
  lastSavedAt: string | null;
}

export function NoteEditor() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const editId = searchParams.get("id");
  const isEditing = !!editId;

  const [loadedNote, setLoadedNote] = useState<NoteState | null>(null);
  const [loading, setLoading] = useState(isEditing);
  const [saving, setSaving] = useState(false);
  const [tagInput, setTagInput] = useState("");
  const [preview, setPreview] = useState(false);
  const [showTagSuggestions, setShowTagSuggestions] = useState(false);
  const [saved, setSaved] = useState(true);
  const tagInputRef = useRef<HTMLInputElement>(null);
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const suggestionsRef = useRef<HTMLDivElement>(null);
  const debounceTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const saveRef = useRef(handleSave);
  const dirtyDuringSave = useRef(false);
  const [images, setImages] = useState<{ id: string; url: string; key: string; file_size: number; mime_type: string; created_at: string }[]>([]);
  const [uploading, setUploading] = useState(false);
  const [organizing, setOrganizing] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const hasUnsaved = !saved;
  const title = loadedNote?.title ?? "";
  const content = loadedNote?.content ?? "";
  const tags = loadedNote?.tags ?? [];
  const lastSavedAt = loadedNote?.lastSavedAt ?? null;

  function setTitle(v: string) { setLoadedNote((p) => p ? { ...p, title: v } : initState({ title: v })); markUnsaved(); }
  function setContent(v: string) { setLoadedNote((p) => p ? { ...p, content: v } : initState({ content: v })); markUnsaved(); }
  function setTags(v: string[] | ((prev: string[]) => string[])) {
    setLoadedNote((p) => {
      const current = p?.tags ?? [];
      const next = typeof v === "function" ? v(current) : v;
      return p ? { ...p, tags: next } : initState({ tags: next });
    });
  }

  function initState(partial: Partial<NoteState>): NoteState {
    return { title: "", content: "", tags: [], summary: null, lastSavedAt: null, ...partial };
  }

  useEffect(() => {
    if (!editId) return;
    async function load() {
      try {
        const [noteRes, imagesRes] = await Promise.all([
          fetch(`/api/notes/${editId}`),
          fetch(`/api/notes/${editId}/images`),
        ]);
        if (!noteRes.ok) throw new Error("Not found");
        const note = await noteRes.json() as {
          id: string; title: string; content: string; tags: string[];
          createdAt: string; updatedAt: string;
        };
        setLoadedNote({
          title: note.title === "Untitled" ? "" : note.title,
          content: note.content,
          tags: note.tags,
          summary: null,
          lastSavedAt: note.updatedAt,
        });
        if (imagesRes.ok) {
          setImages(await imagesRes.json());
        }
      } catch {
        router.push("/dashboard");
      } finally {
        setLoading(false);
      }
    }
    load();
  }, [editId, router]);

  function markUnsaved() {
    dirtyDuringSave.current = true;
    setSaved(false);
  }

  function resizeTextarea() {
    const ta = textareaRef.current;
    if (ta) {
      ta.style.height = "auto";
      ta.style.height = `${Math.max(ta.scrollHeight, 400)}px`;
    }
  }

  async function handleSave() {
    dirtyDuringSave.current = false;
    setSaving(true);
    try {
      const now = new Date().toISOString();
      const body = { title: title.trim() || "Untitled", content, tags, summary: loadedNote?.summary ?? null };

      if (isEditing) {
        const res = await fetch(`/api/notes/${editId}`, {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(body),
        });
        if (!res.ok) throw new Error("Update failed");
      } else {
        const res = await fetch("/api/notes", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(body),
        });
        if (!res.ok) throw new Error("Create failed");
        const created = await res.json() as { id: string };
        setSaved(true);
        setLoadedNote((p) => p ? { ...p, lastSavedAt: now } : null);
        router.replace(`/dashboard/new?id=${created.id}`);
        return;
      }

      setSaved(!dirtyDuringSave.current);
      setLoadedNote((p) => p ? { ...p, lastSavedAt: now } : null);

      if (isEditing && content.trim().length >= 20) {
        fetch(`/api/notes/${editId}/embeddings`, { method: "POST" }).catch(() => {});
      }
    } catch {
      alert("Failed to save. Please try again.");
    } finally {
      setSaving(false);
    }
  }

  useEffect(() => {
    saveRef.current = handleSave;
  });

  async function handleUploadImage(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file || !editId) return;

    if (!["image/png", "image/jpeg", "image/webp", "image/gif"].includes(file.type)) {
      alert("Only PNG, JPEG, WebP, and GIF images are supported.");
      return;
    }
    if (file.size > 10 * 1024 * 1024) {
      alert("Image must be smaller than 10 MB.");
      return;
    }

    setUploading(true);
    try {
      const { data, error } = await insforge.storage
        .from("note-images")
        .uploadAuto(file);

      if (error || !data) throw new Error(error?.message ?? "Upload failed");

      const res = await fetch(`/api/notes/${editId}/images`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          url: data.url,
          key: data.key,
          fileSize: file.size,
          mimeType: file.type,
        }),
      });

      if (!res.ok) throw new Error("Failed to save image metadata");

      const image = await res.json();
      setImages((prev) => [...prev, image]);
    } catch {
      alert("Failed to upload image. Please try again.");
    } finally {
      setUploading(false);
      if (fileInputRef.current) fileInputRef.current.value = "";
    }
  }

  async function handleDeleteImage(imageId: string, key: string) {
    const confirmed = window.confirm("Remove this image?");
    if (!confirmed) return;

    try {
      await insforge.storage.from("note-images").remove(key);
      await insforge.database.from("note_images").delete().eq("id", imageId);
      setImages((prev) => prev.filter((img) => img.id !== imageId));
    } catch {
      alert("Failed to delete image.");
    }
  }

  async function handleOrganize() {
    if (content.trim().length < 50) {
      alert("Note content must be at least 50 characters to auto-organize.");
      return;
    }
    setOrganizing(true);
    try {
      const noteId = editId || "new";
      const res = await fetch(`/api/notes/${noteId}/organize`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ content }),
      });
      if (!res.ok) {
        const err = await res.json().catch(() => ({}));
        throw new Error((err as { error?: string }).error ?? "Auto-organize failed");
      }
      const result = await res.json() as { title?: string; summary?: string | null; tags?: string[] };
      setLoadedNote((p) => ({
        ...(p ?? initState({})),
        title: result.title ?? p?.title ?? "",
        tags: result.tags ?? p?.tags ?? [],
      }));
      if (result.summary != null) {
        setLoadedNote((p) => p ? { ...p, summary: result.summary ?? null } : null);
      }
      markUnsaved();
    } catch (err) {
      alert(err instanceof Error ? err.message : "Auto-organize failed");
    } finally {
      setOrganizing(false);
    }
  }

  function addTag(tag: string) {
    const trimmed = tag.trim().toLowerCase();
    if (!trimmed || tags.includes(trimmed)) return;
    setTags((prev) => [...prev, trimmed]);
    setTagInput("");
    setShowTagSuggestions(false);
    markUnsaved();
    tagInputRef.current?.focus();
  }

  function removeTag(tag: string) {
    setTags((prev) => prev.filter((t) => t !== tag));
    markUnsaved();
  }

  function handleTagKeyDown(e: React.KeyboardEvent<HTMLInputElement>) {
    if (e.key === "Enter" || e.key === ",") {
      e.preventDefault();
      if (tagInput.trim()) {
        addTag(tagInput);
      }
    }
    if (e.key === "Backspace" && !tagInput && tags.length > 0) {
      removeTag(tags[tags.length - 1]);
    }
    if (e.key === "ArrowDown" && filteredSuggestions.length > 0) {
      e.preventDefault();
    }
  }

  function handleBack(e: React.MouseEvent) {
    if (hasUnsaved) {
      const leave = window.confirm("You have unsaved changes. Leave anyway?");
      if (!leave) {
        e.preventDefault();
        return;
      }
    }
    router.push("/dashboard");
  }

  useEffect(() => {
    resizeTextarea();
  }, [content]);

  useEffect(() => {
    if (!hasUnsaved) return;
    function handleBeforeUnload(e: BeforeUnloadEvent) {
      e.preventDefault();
    }
    window.addEventListener("beforeunload", handleBeforeUnload);
    return () => window.removeEventListener("beforeunload", handleBeforeUnload);
  }, [hasUnsaved]);

  useEffect(() => {
    function handleClickOutside(e: MouseEvent) {
      if (
        suggestionsRef.current &&
        !suggestionsRef.current.contains(e.target as Node) &&
        tagInputRef.current &&
        !tagInputRef.current.contains(e.target as Node)
      ) {
        setShowTagSuggestions(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  useEffect(() => {
    if (!hasUnsaved) return;

    if (debounceTimer.current) clearTimeout(debounceTimer.current);
    debounceTimer.current = setTimeout(() => {
      saveRef.current();
    }, 2000);

    return () => {
      if (debounceTimer.current) clearTimeout(debounceTimer.current);
    };
  }, [hasUnsaved]);

  const allTagSuggestions = useMemo(() => {
    const set = new Set(knownTags);
    return [...set].sort();
  }, []);

  const filteredSuggestions = useMemo(() => {
    const q = tagInput.trim().toLowerCase();
    const available = allTagSuggestions.filter((t) => !tags.includes(t));
    if (!q) return available.slice(0, 8);
    return available.filter((t) => t.includes(q)).slice(0, 8);
  }, [tagInput, allTagSuggestions, tags]);

  const words = wordCount(content);
  const chars = content.length;

  if (loading) {
    return (
      <div className="mx-auto flex w-full max-w-4xl flex-1 items-center justify-center px-4 py-20">
        <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
      </div>
    );
  }

  return (
    <div className="mx-auto flex w-full max-w-4xl flex-1 flex-col px-4 py-8">
      <div className="flex items-center justify-between">
        <button
          onClick={handleBack}
          className="flex items-center gap-1.5 text-sm font-bold text-muted-foreground transition-colors hover:text-foreground"
        >
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          Notes
        </button>

        <div className="flex items-center gap-4">
          <span
            className={`font-mono text-xs ${
              saved ? "text-muted-foreground" : "text-amber-500"
            }`}
          >
            {saving
              ? "Saving…"
              : saved
                ? lastSavedAt
                  ? `Saved ${relativeTime(lastSavedAt)}`
                  : "All changes saved"
                : "Unsaved changes"}
          </span>
          <button
            onClick={handleOrganize}
            disabled={organizing || !content.trim()}
            className="flex items-center gap-1.5 rounded-lg border border-border px-4 py-2 text-sm font-bold text-muted-foreground transition-colors hover:border-ring hover:text-ring disabled:opacity-50"
            title="Auto-organize title, summary, and tags"
          >
            {organizing ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              <Sparkles className="h-4 w-4" />
            )}
            {organizing ? "Organizing…" : "Auto-organize"}
          </button>
          <button
            onClick={handleSave}
            disabled={saved || saving}
            className="rounded-lg bg-ring px-5 py-2 text-sm font-black text-white transition-colors hover:bg-ring/90 disabled:opacity-50"
          >
            {saving ? "Saving…" : isEditing ? "Update" : "Save"}
          </button>
        </div>
      </div>

      <div className="mt-12">
        <div className="relative">
          <input
            type="text"
            value={title}
            onChange={(e) => { setTitle(e.target.value); }}
            placeholder="Note title…"
            className="w-full bg-transparent text-4xl font-black tracking-[-0.06em] text-foreground placeholder:text-muted-foreground/50 focus:outline-none"
          />
          <div className="absolute bottom-0 left-0 right-0 h-px scale-x-0 bg-ring/30 transition-transform duration-200 focus-within:scale-x-100" />
        </div>

        <div className="mt-6 flex items-center gap-1 rounded-xl border border-border bg-card p-0.5 w-fit">
          <button
            onClick={() => setPreview(false)}
            className={`flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-bold transition-colors ${
              !preview
                ? "bg-primary text-primary-foreground"
                : "text-muted-foreground hover:text-foreground"
            }`}
          >
            <Edit3 className="h-3.5 w-3.5" />
            Write
          </button>
          <button
            onClick={() => setPreview(true)}
            className={`flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-bold transition-colors ${
              preview
                ? "bg-primary text-primary-foreground"
                : "text-muted-foreground hover:text-foreground"
            }`}
          >
            <Eye className="h-3.5 w-3.5" />
            Preview
          </button>
        </div>

        {preview ? (
          <div className="mt-6 min-h-[50vh] rounded-2xl border border-border bg-card p-6">
            {content.trim() ? (
              <div className="prose-custom">{renderMarkdown(content)}</div>
            ) : (
              <p className="text-sm italic text-muted-foreground/50">
                Nothing to preview
              </p>
            )}
          </div>
        ) : (
          <textarea
            ref={textareaRef}
            value={content}
            onChange={(e) => { setContent(e.target.value); }}
            onInput={resizeTextarea}
            placeholder="Write your note…"
            className="mt-6 w-full resize-none bg-transparent text-base leading-8 text-foreground placeholder:text-muted-foreground/50 focus:outline-none"
            style={{ minHeight: "400px" }}
          />
        )}
      </div>

      {loadedNote?.summary && (
        <div className="mx-auto mt-6 flex w-full max-w-4xl items-start gap-2 rounded-xl border border-ring/20 bg-ring/5 px-4 py-3">
          <Sparkles className="mt-0.5 h-4 w-4 shrink-0 text-ring" aria-hidden="true" />
          <div className="flex-1">
            <p className="text-xs font-bold uppercase tracking-wider text-ring">AI Summary</p>
            <p className="mt-0.5 text-sm leading-relaxed text-muted-foreground">{loadedNote.summary}</p>
          </div>
          <button
            onClick={() => setLoadedNote((p) => p ? { ...p, summary: null } : null)}
            className="flex h-5 w-5 items-center justify-center rounded-full text-muted-foreground transition-colors hover:text-foreground"
          >
            <X className="h-3 w-3" />
          </button>
        </div>
      )}

      <div className="mt-auto">
        <div className="flex items-center gap-4 border-t border-border pt-4 pb-3">
          <span className="font-mono text-xs text-muted-foreground">
            {words} words
          </span>
          <span className="font-mono text-xs text-muted-foreground">
            {chars} chars
          </span>
          {words > 0 && (
            <span className="font-mono text-xs text-muted-foreground">
              {readingTime(words)}
            </span>
          )}
        </div>

        <div className="border-t border-border pt-6 pb-4">
          <p className="font-mono text-xs uppercase tracking-[0.3em] text-muted-foreground">
            Tags
          </p>
          <div className="relative mt-3">
            <div className="flex flex-wrap items-center gap-2">
              {tags.map((tag) => (
                <Badge key={tag} variant="secondary" className="gap-1.5 px-3 py-1.5 text-xs font-bold">
                  {tag}
                  <button
                    onClick={() => removeTag(tag)}
                    className="-mr-0.5 flex h-4 w-4 items-center justify-center rounded-full text-muted-foreground transition-colors hover:bg-foreground/10 hover:text-foreground"
                  >
                    <X className="h-3 w-3" aria-hidden="true" />
                  </button>
                </Badge>
              ))}
              <div className="relative">
                <input
                  ref={tagInputRef}
                  type="text"
                  value={tagInput}
                  onChange={(e) => {
                    setTagInput(e.target.value);
                    setShowTagSuggestions(true);
                  }}
                  onFocus={() => setShowTagSuggestions(true)}
                  onKeyDown={handleTagKeyDown}
                  placeholder={tags.length === 0 ? "Type a tag and press Enter…" : ""}
                  className="min-w-[120px] flex-1 bg-transparent text-sm text-foreground placeholder:text-muted-foreground/50 focus:outline-none"
                />
                {showTagSuggestions && filteredSuggestions.length > 0 && (
                  <div
                    ref={suggestionsRef}
                    className="absolute left-0 top-full z-50 mt-1 w-56 rounded-xl border border-border bg-card p-1 shadow-lg"
                  >
                    {filteredSuggestions.map((tag) => (
                      <button
                        key={tag}
                        onClick={() => addTag(tag)}
                        className="flex w-full items-center gap-2 rounded-lg px-3 py-2 text-left text-xs font-bold uppercase tracking-wider text-foreground transition-colors hover:bg-secondary"
                      >
                        <Plus className="h-3 w-3 text-ring" aria-hidden="true" />
                        {tag}
                      </button>
                    ))}
                  </div>
                )}
        </div>

        {editId && (
          <div className="border-t border-border pt-6 pb-4">
            <p className="font-mono text-xs uppercase tracking-[0.3em] text-muted-foreground">
              Images
            </p>
            <div className="mt-3">
              {images.length > 0 && (
                <div className="mb-3 flex flex-wrap gap-3">
                  {images.map((img) => (
                    <div key={img.id} className="group relative">
                      <img
                        src={img.url}
                        alt=""
                        className="h-20 w-20 rounded-xl border border-border object-cover"
                      />
                      <button
                        onClick={() => handleDeleteImage(img.id, img.key)}
                        className="absolute -right-1.5 -top-1.5 flex h-5 w-5 items-center justify-center rounded-full bg-destructive text-destructive-foreground opacity-0 shadow-sm transition-opacity group-hover:opacity-100"
                      >
                        <Trash2 className="h-3 w-3" />
                      </button>
                    </div>
                  ))}
                </div>
              )}
              <label className="inline-flex cursor-pointer items-center gap-2 rounded-lg border border-border bg-card px-4 py-2 text-sm font-bold text-muted-foreground transition-colors hover:border-ring hover:text-ring">
                {uploading ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : (
                  <ImagePlus className="h-4 w-4" />
                )}
                {uploading ? "Uploading…" : "Add Image"}
                <input
                  ref={fileInputRef}
                  type="file"
                  accept="image/png,image/jpeg,image/webp,image/gif"
                  className="hidden"
                  onChange={handleUploadImage}
                  disabled={uploading}
                />
              </label>
            </div>
          </div>
        )}
      </div>
          </div>
        </div>
      </div>
    </div>
  );
}
