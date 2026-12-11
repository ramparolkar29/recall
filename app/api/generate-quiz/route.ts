import { NextResponse, type NextRequest } from "next/server";
import {
  AiGenerationError,
  AiNotConfiguredError,
  generateQuestionsFromNotes,
} from "@/lib/ai";
import { isAiConfigured, isSupabaseConfigured } from "@/lib/env";
import { createClient } from "@/lib/supabase/server";

export const runtime = "nodejs";
export const maxDuration = 120;

export async function POST(request: NextRequest) {
  try {
    if (!isSupabaseConfigured()) {
      return NextResponse.json(
        { error: "Supabase is not configured yet. Add your keys to .env.local and restart." },
        { status: 503, headers: { "x-recall-code": "SUPABASE_NOT_CONFIGURED" } },
      );
    }
    if (!isAiConfigured()) {
      return NextResponse.json(
        {
          error:
            "AI quiz generation is not set up. Add AI_API_KEY to .env.local (free Gemini key: aistudio.google.com/apikey) and restart.",
          code: "AI_NOT_CONFIGURED",
        },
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

    let body: { documentId?: unknown };
    try {
      body = (await request.json()) as { documentId?: unknown };
    } catch {
      return NextResponse.json({ error: "Invalid request." }, { status: 400 });
    }

    const documentId = typeof body.documentId === "string" ? body.documentId : "";
    if (!/^[0-9a-f-]{36}$/i.test(documentId)) {
      return NextResponse.json({ error: "Choose a document first." }, { status: 400 });
    }

    const { data: document, error: documentError } = await supabase
      .from("documents")
      .select("id, title, content")
      .eq("id", documentId)
      .maybeSingle();

    if (documentError) {
      console.error("[generate-quiz] document lookup failed", documentError);
      return NextResponse.json(
        { error: "Could not load that document. Please try again." },
        { status: 500 },
      );
    }
    if (!document) {
      return NextResponse.json({ error: "Document not found." }, { status: 404 });
    }
    if ((document.content as string).length < 400) {
      return NextResponse.json(
        { error: "These notes are too short to build a quiz. Upload a fuller chapter or unit." },
        { status: 422 },
      );
    }

    let generated: Awaited<ReturnType<typeof generateQuestionsFromNotes>>;
    try {
      generated = await generateQuestionsFromNotes(document.content as string, 10);
    } catch (error) {
      if (error instanceof AiNotConfiguredError) {
        return NextResponse.json(
          {
            error:
              "AI quiz generation is not configured. Add AI_API_KEY to .env.local (free Gemini key: aistudio.google.com/apikey) and restart.",
            code: "AI_NOT_CONFIGURED",
          },
          { status: 503 },
        );
      }
      if (error instanceof AiGenerationError) {
        return NextResponse.json({ error: error.message }, { status: 502 });
      }
      console.error("[generate-quiz] ai failed", error);
      return NextResponse.json(
        { error: "The quiz could not be generated. Please try again." },
        { status: 500 },
      );
    }

    const { data: quiz, error: quizError } = await supabase
      .from("quizzes")
      .insert({
        user_id: user.id,
        document_id: document.id,
        title: (document.title as string).slice(0, 120),
        question_count: generated.questions.length,
        model: generated.model,
      })
      .select("id")
      .single();

    if (quizError || !quiz) {
      console.error("[generate-quiz] quiz insert failed", quizError);
      return NextResponse.json(
        { error: "The quiz could not be saved. Please try again." },
        { status: 500 },
      );
    }

    const rows = generated.questions.map((question, index) => ({
      quiz_id: quiz.id,
      order_index: index,
      topic: question.topic,
      question: question.question,
      options: question.options,
      correct_index: question.correctIndex,
      explanation: question.explanation,
    }));

    const { error: questionsError } = await supabase.from("questions").insert(rows);
    if (questionsError) {
      console.error("[generate-quiz] questions insert failed", questionsError);
      await supabase.from("quizzes").delete().eq("id", quiz.id);
      return NextResponse.json(
        { error: "The quiz could not be saved. Please try again." },
        { status: 500 },
      );
    }

    return NextResponse.json({
      quizId: quiz.id,
      title: document.title,
      questionCount: rows.length,
    });
  } catch (error) {
    console.error("[generate-quiz] unexpected", error);
    return NextResponse.json(
      { error: "Something went wrong while generating the quiz. Please try again." },
      { status: 500 },
    );
  }
}
