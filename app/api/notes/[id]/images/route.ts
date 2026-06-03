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

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> },
) {
  const { client, error } = await assertAuth(request);
  if (!client) return error;

  const { id } = await params;

  const { data, error: dbError } = await client.database
    .from("note_images")
    .select("id, url, key, file_size, mime_type, created_at")
    .eq("note_id", id)
    .order("created_at", { ascending: true });

  if (dbError) {
    return Response.json({ error: dbError.message }, { status: 500 });
  }

  return NextResponse.json(data ?? []);
}

export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> },
) {
  const { client, error } = await assertAuth(request);
  if (!client) return error;

  const { id } = await params;
  const { url, key, fileSize, mimeType } = await request.json() as {
    url: string;
    key: string;
    fileSize: number;
    mimeType: string;
  };

  const { data: image, error: dbError } = await client.database
    .from("note_images")
    .insert([{ note_id: id, url, key, file_size: fileSize, mime_type: mimeType }])
    .select()
    .single();

  if (dbError) {
    return Response.json({ error: dbError.message }, { status: 500 });
  }

  return NextResponse.json(image, { status: 201 });
}
