import { NextRequest, NextResponse } from "next/server";
import { createServerClient } from "@insforge/sdk/ssr";

export async function GET(request: NextRequest) {
  const client = createServerClient({ cookies: request.cookies });
  const { data: authData } = await client.auth.getCurrentUser();
  if (!authData?.user) {
    return Response.json({ error: "Unauthorized" }, { status: 401 });
  }

  const q = request.nextUrl.searchParams.get("q")?.trim();
  if (!q) {
    return NextResponse.json([]);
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
        input: q,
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

    const { data: results, error: searchError } = await client.database.rpc(
      "search_notes",
      {
        user_id: authData.user.id,
        query_embedding: embedding,
        match_threshold: 0.7,
        match_count: 10,
      },
    );

    if (searchError) {
      return Response.json({ error: searchError.message }, { status: 500 });
    }

    return NextResponse.json(results ?? []);
  } catch (err) {
    return Response.json(
      { error: err instanceof Error ? err.message : "Search failed" },
      { status: 500 },
    );
  }
}
