import { NextRequest, NextResponse } from "next/server";
import { createServerClient } from "@insforge/sdk/ssr";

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

export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> },
) {
  const { client, error } = await assertAuth(request);
  if (!client) return error;

  const { id } = await params;

  const { data: note } = await client.database
    .from("notes")
    .select("content")
    .eq("id", id)
    .single();

  const content = (note as { content?: string } | null)?.content;
  if (!content || content.trim().length < 20) {
    return Response.json({ error: "Note too short for embedding" }, { status: 400 });
  }

  const openrouterKey = process.env.OPENROUTER_API_KEY;
  if (!openrouterKey) {
    return Response.json({ error: "AI service not configured" }, { status: 500 });
  }

  try {
    const embedRes = await fetch("https://openrouter.ai/api/v1/embeddings", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${openrouterKey}`,
      },
      body: JSON.stringify({
        model: "openai/text-embedding-3-small",
        input: content,
      }),
    });

    if (!embedRes.ok) {
      return Response.json({ error: "Embedding failed" }, { status: 502 });
    }

    const embedData = await embedRes.json() as {
      data?: { embedding: number[] }[];
    };
    const embedding = embedData?.data?.[0]?.embedding;
    if (!embedding) {
      return Response.json({ error: "No embedding returned" }, { status: 502 });
    }

    const { error: upsertError } = await client.database.rpc("upsert_note_embedding", {
      p_note_id: id,
      p_embedding: embedding,
    });

    if (upsertError) {
      return Response.json({ error: upsertError.message }, { status: 500 });
    }

    return NextResponse.json({ indexed: true });
  } catch (err) {
    return Response.json(
      { error: err instanceof Error ? err.message : "Indexing failed" },
      { status: 500 },
    );
  }
}
