import { NextResponse, type NextRequest } from "next/server";
import { isSupabaseConfigured } from "@/lib/env";
import { extractPdfText, normalizeNotes } from "@/lib/pdf";
import { createClient } from "@/lib/supabase/server";

export const runtime = "nodejs";
export const maxDuration = 60;

const MAX_BYTES = 4 * 1024 * 1024; // keep Vercel's ~4.5 MB request-body limit safe
const MIN_CHARS = 400;

export async function POST(request: NextRequest) {
  try {
    if (!isSupabaseConfigured()) {
      return NextResponse.json(
        { error: "Supabase is not configured yet. Add your keys to .env.local and restart." },
        { status: 503 },
      );
    }

    const supabase = await createClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();
    if (!user) {
      return NextResponse.json({ error: "Please log in again." }, { status: 401 });
    }

    let form: FormData;
    try {
      form = await request.formData();
    } catch {
      return NextResponse.json({ error: "Attach a PDF file to upload." }, { status: 400 });
    }
    const file = form.get("file");

    if (!(file instanceof File)) {
      return NextResponse.json({ error: "Attach a PDF file to upload." }, { status: 400 });
    }
    const isPdf =
      file.type === "application/pdf" || file.name.toLowerCase().endsWith(".pdf");
    if (!isPdf) {
      return NextResponse.json({ error: "Only PDF files are supported." }, { status: 415 });
    }
    if (file.size === 0) {
      return NextResponse.json({ error: "That file is empty." }, { status: 400 });
    }
    if (file.size > MAX_BYTES) {
      return NextResponse.json(
        { error: "PDF is larger than 4 MB. Split the chapter or compress it and try again." },
        { status: 413 },
      );
    }

    const { count } = await supabase
      .from("documents")
      .select("id", { count: "exact", head: true })
      .eq("user_id", user.id);
    if ((count ?? 0) >= 50) {
      return NextResponse.json(
        { error: "You have reached 50 documents. Delete some from the library to upload more." },
        { status: 409 },
      );
    }

    let extracted: { totalPages: number; text: string };
    try {
      extracted = await extractPdfText(await file.arrayBuffer());
    } catch (error) {
      console.error("[documents] pdf parse failed", error);
      return NextResponse.json(
        { error: "Could not read this PDF. It may be corrupted or password-protected." },
        { status: 422 },
      );
    }

    const content = normalizeNotes(extracted.text);
    if (content.length < MIN_CHARS) {
      return NextResponse.json(
        {
          error:
            "Very little selectable text was found. Scanned/image-only PDFs need OCR first — export a text-based PDF from your notes.",
        },
        { status: 422 },
      );
    }

    const rawTitle = String(form.get("title") ?? "").trim();
    const title =
      (rawTitle || file.name.replace(/\.pdf$/i, "")).slice(0, 120) || "Untitled notes";

    const { data, error } = await supabase
      .from("documents")
      .insert({
        user_id: user.id,
        title,
        file_name: file.name.slice(0, 200),
        page_count: extracted.totalPages,
        char_count: content.length,
        content,
      })
      .select("id, title, page_count, char_count, created_at")
      .single();

    if (error) {
      console.error("[documents] insert failed", error);
      return NextResponse.json(
        { error: "The notes could not be saved. Please try again." },
        { status: 500 },
      );
    }

    return NextResponse.json({ document: data }, { status: 201 });
  } catch (error) {
    console.error("[documents] unexpected", error);
    return NextResponse.json(
      { error: "Something went wrong while processing the PDF. Please try again." },
      { status: 500 },
    );
  }
}
