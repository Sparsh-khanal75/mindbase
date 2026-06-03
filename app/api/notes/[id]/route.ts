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

async function assertAuth(request: NextRequest) {
  const client = getClient(request);
  const { data } = await client.auth.getCurrentUser();
  if (!data?.user) {
    return { client: null as typeof client | null, error: Response.json({ error: "Unauthorized" }, { status: 401 }) as Response };
  }
  return { client, error: undefined as Response | undefined };
}

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> },
) {
  const { client, error } = await assertAuth(request);
  if (!client) return error;

  const { id } = await params;

  const { data, error: dbError } = await client.database
    .from("notes")
    .select("*, note_tags(tag)")
    .eq("id", id)
    .single();

  if (dbError) {
    return Response.json({ error: dbError.message }, { status: 404 });
  }

  const note = data as NoteRow;
  return NextResponse.json({
    id: note.id,
    title: note.title,
    content: note.content,
    summary: note.summary,
    tags: note.note_tags?.map((t) => t.tag) ?? [],
    createdAt: note.created_at,
    updatedAt: note.updated_at,
  });
}

export async function PATCH(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> },
) {
  const { client, error } = await assertAuth(request);
  if (!client) return error;

  const { id } = await params;
  const body = await request.json();
  const { title, content, summary, tags } = body as {
    title?: string;
    content?: string;
    summary?: string | null;
    tags?: string[];
  };

  const updateFields: Record<string, string | null> = {};
  if (title !== undefined) updateFields.title = title.trim() || "Untitled";
  if (content !== undefined) updateFields.content = content;
  if (summary !== undefined) updateFields.summary = summary;

  if (Object.keys(updateFields).length > 0) {
    const { error: updateError } = await client.database
      .from("notes")
      .update(updateFields)
      .eq("id", id);

    if (updateError) {
      return Response.json({ error: updateError.message }, { status: 500 });
    }
  }

  if (tags !== undefined) {
    const { error: delError } = await client.database
      .from("note_tags")
      .delete()
      .eq("note_id", id);

    if (delError) {
      return Response.json({ error: delError.message }, { status: 500 });
    }

    if (tags.length > 0) {
      const tagRows = tags.map((tag) => ({
        note_id: id,
        tag: tag.trim().toLowerCase(),
      }));
      const { error: tagError } = await client.database
        .from("note_tags")
        .insert(tagRows);

      if (tagError) {
        return Response.json({ error: tagError.message }, { status: 500 });
      }
    }
  }

  const { data: updated, error: fetchError } = await client.database
    .from("notes")
    .select("*, note_tags(tag)")
    .eq("id", id)
    .single();

  if (fetchError || !updated) {
    return Response.json({ error: fetchError?.message ?? "Note not found" }, { status: 404 });
  }

  const note = updated as NoteRow;
  return NextResponse.json({
    id: note.id,
    title: note.title,
    content: note.content,
    summary: note.summary,
    tags: note.note_tags?.map((t) => t.tag) ?? [],
    createdAt: note.created_at,
    updatedAt: note.updated_at,
  });
}

export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> },
) {
  const { client, error } = await assertAuth(request);
  if (!client) return error;

  const { id } = await params;

  const { error: dbError } = await client.database
    .from("notes")
    .delete()
    .eq("id", id);

  if (dbError) {
    return Response.json({ error: dbError.message }, { status: 500 });
  }

  return new Response(null, { status: 204 });
}
