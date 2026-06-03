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
  const body = await request.json().catch(() => ({}));
  let content = body.content as string | undefined;

  if (!content || content.trim().length < 50) {
    try {
      const { data: note } = await client.database
        .from("notes")
        .select("content")
        .eq("id", id)
        .single();
      content = (note as { content?: string } | null)?.content;
    } catch {
      // Note might not exist yet (new note flow), use provided content
    }
  }

  if (!content || content.trim().length < 50) {
    return Response.json(
      { error: "Note content must be at least 50 characters to auto-organize." },
      { status: 400 },
    );
  }

  const openrouterKey = process.env.OPENROUTER_API_KEY;
  if (!openrouterKey) {
    return Response.json({ error: "AI service not configured" }, { status: 500 });
  }

  const systemPrompt = `You are a technical note organizer. Given the following note content, suggest an organized version. Return ONLY valid JSON with these fields:
- "title": a concise, descriptive title (max 10 words, no quotes in the value)
- "summary": a one-sentence summary of the key insight
- "tags": an array of 2-4 relevant single-word tags (lowercase)

Example response:
{"title": "API Design for Idempotent Billing", "summary": "Using client-generated idempotency keys ensures safe retries on payment mutations.", "tags": ["backend", "architecture", "design"]}`;

  try {
    const aiRes = await fetch("https://openrouter.ai/api/v1/chat/completions", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${openrouterKey}`,
        "HTTP-Referer": process.env.NEXT_PUBLIC_APP_URL ?? "http://localhost:3000",
      },
      body: JSON.stringify({
        model: "openai/gpt-4o-mini",
        messages: [
          { role: "system", content: systemPrompt },
          { role: "user", content },
        ],
        max_tokens: 300,
        temperature: 0.3,
      }),
    });

    if (!aiRes.ok) {
      const errText = await aiRes.text();
      return Response.json({ error: `AI service error: ${errText}` }, { status: 502 });
    }

    const aiData = await aiRes.json() as {
      choices?: { message?: { content?: string } }[];
    };
    const raw = aiData?.choices?.[0]?.message?.content;
    if (!raw) {
      return Response.json({ error: "AI returned empty response" }, { status: 502 });
    }

    const parsed = JSON.parse(raw.replace(/```json\s*/i, "").replace(/```\s*$/, "").trim()) as {
      title?: string;
      summary?: string;
      tags?: string[];
    };

    if (!parsed.title && !parsed.summary && !parsed.tags) {
      return Response.json({ error: "AI returned invalid structure" }, { status: 502 });
    }

    return NextResponse.json({
      title: parsed.title ?? "",
      summary: parsed.summary ?? null,
      tags: (parsed.tags ?? []).map((t) => t.toLowerCase().replace(/[^a-z0-9-]/g, "")).filter(Boolean),
    });
  } catch (err) {
    return Response.json({ error: err instanceof Error ? err.message : "AI request failed" }, { status: 502 });
  }
}
