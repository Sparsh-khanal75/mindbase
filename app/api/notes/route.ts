import { NextRequest, NextResponse } from "next/server";
import { createServerClient } from "@insforge/sdk/ssr";

interface NoteRow {
  id: string;
  user_id: string;
  title: string;
  content: string;
  summary: string | null;
  created_at: string;
  updated_at: string;
  note_tags?: { tag: string }[];
}

function getClient(request: NextRequest) {
  return createServerClient({ cookies: request.cookies });
}

export async function GET(request: NextRequest) {
  const client = getClient(request);
  const { data } = await client.auth.getCurrentUser();
  if (!data?.user) {
    return Response.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { data: notesData, error: notesError } = await client.database
    .from("notes")
    .select("*, note_tags(tag)")
    .order("updated_at", { ascending: false });

  if (notesError) {
    return Response.json({ error: notesError.message }, { status: 500 });
  }

  const notes = (notesData as NoteRow[] | null)?.map((n) => ({
    id: n.id,
    title: n.title,
    content: n.content,
    summary: n.summary,
    tags: n.note_tags?.map((t) => t.tag) ?? [],
    createdAt: n.created_at,
    updatedAt: n.updated_at,
  }));

  return NextResponse.json(notes ?? []);
}

export async function POST(request: NextRequest) {
  const client = getClient(request);
  const { data } = await client.auth.getCurrentUser();
  if (!data?.user) {
    return Response.json({ error: "Unauthorized" }, { status: 401 });
  }

  const body = await request.json();
  const { title, content, tags } = body as {
    title?: string;
    content?: string;
    tags?: string[];
  };

  const noteTitle = title?.trim() || "Untitled";
  const noteContent = content ?? "";

  const { data: note, error: noteError } = await client.database
    .from("notes")
    .insert([{ title: noteTitle, content: noteContent }])
    .select()
    .single();

  if (noteError || !note) {
    return Response.json({ error: noteError?.message ?? "Failed to create note" }, { status: 500 });
  }

  if (tags && tags.length > 0) {
    const tagRows = tags.map((tag) => ({
      note_id: (note as NoteRow).id,
      tag: tag.trim().toLowerCase(),
    }));
    const { error: tagError } = await client.database
      .from("note_tags")
      .insert(tagRows);

    if (tagError) {
      return Response.json({ error: tagError.message }, { status: 500 });
    }
  }

  const created = note as NoteRow;
  return NextResponse.json({
    id: created.id,
    title: created.title,
    content: created.content,
    summary: created.summary,
    tags: tags ?? [],
    createdAt: created.created_at,
    updatedAt: created.updated_at,
  }, { status: 201 });
}
