import { NextResponse, type NextRequest } from "next/server";
import { isSupabaseConfigured } from "@/lib/env";
import { aggregateTopics } from "@/lib/stats";
import { createClient } from "@/lib/supabase/server";

export const runtime = "nodejs";

type AnswerInput = { questionId: string; selectedIndex: number };

type QuestionRow = {
  id: string;
  order_index: number;
  topic: string;
  correct_index: number;
  explanation: string;
};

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

    let body: { quizId?: unknown; answers?: unknown };
    try {
      body = (await request.json()) as { quizId?: unknown; answers?: unknown };
    } catch {
      return NextResponse.json({ error: "Invalid request." }, { status: 400 });
    }

    const quizId = typeof body.quizId === "string" ? body.quizId : "";
    if (!/^[0-9a-f-]{36}$/i.test(quizId)) {
      return NextResponse.json({ error: "Quiz not found." }, { status: 400 });
    }

    const answers: AnswerInput[] = Array.isArray(body.answers)
      ? body.answers
          .map((item) => {
            if (!item || typeof item !== "object") return null;
            const a = item as Record<string, unknown>;
            return {
              questionId: typeof a.questionId === "string" ? a.questionId : "",
              selectedIndex: Number(a.selectedIndex),
            };
          })
          .filter(
            (a): a is AnswerInput =>
              Boolean(a) &&
              /^[0-9a-f-]{36}$/i.test(a!.questionId) &&
              Number.isInteger(a!.selectedIndex) &&
              a!.selectedIndex >= 0 &&
              a!.selectedIndex <= 3,
          )
      : [];

    const { data: quiz, error: quizError } = await supabase
      .from("quizzes")
      .select("id, title")
      .eq("id", quizId)
      .maybeSingle();

    if (quizError) {
      console.error("[attempts] quiz lookup failed", quizError);
      return NextResponse.json({ error: "Could not load this quiz." }, { status: 500 });
    }
    if (!quiz) {
      return NextResponse.json({ error: "Quiz not found." }, { status: 404 });
    }

    const { data: questions, error: questionsError } = await supabase
      .from("questions")
      .select("id, order_index, topic, correct_index, explanation")
      .eq("quiz_id", quizId)
      .order("order_index", { ascending: true });

    if (questionsError || !questions?.length) {
      console.error("[attempts] questions lookup failed", questionsError);
      return NextResponse.json({ error: "Could not load this quiz." }, { status: 500 });
    }

    const questionRows = questions as QuestionRow[];
    const byId = new Map(questionRows.map((q) => [q.id, q]));

    const seen = new Set<string>();
    for (const answer of answers) {
      if (!byId.has(answer.questionId) || seen.has(answer.questionId)) {
        return NextResponse.json(
          { error: "Answers did not match this quiz. Reload the page and try again." },
          { status: 422 },
        );
      }
      seen.add(answer.questionId);
    }
    if (answers.length !== questionRows.length) {
      return NextResponse.json(
        { error: "Answer every question before submitting." },
        { status: 422 },
      );
    }

    const results = questionRows.map((question) => {
      const answer = answers.find((a) => a.questionId === question.id)!;
      return {
        questionId: question.id,
        correctIndex: question.correct_index,
        selectedIndex: answer.selectedIndex,
        isCorrect: answer.selectedIndex === question.correct_index,
        explanation: question.explanation,
        topic: question.topic,
      };
    });

    const score = results.filter((r) => r.isCorrect).length;

    const { data: attempt, error: attemptError } = await supabase
      .from("attempts")
      .insert({
        user_id: user.id,
        quiz_id: quizId,
        score,
        total: questionRows.length,
      })
      .select("id")
      .single();

    if (attemptError || !attempt) {
      console.error("[attempts] insert failed", attemptError);
      return NextResponse.json(
        { error: "Your score could not be saved. Please try again." },
        { status: 500 },
      );
    }

    const { error: answersError } = await supabase.from("attempt_answers").insert(
      results.map((result) => ({
        attempt_id: attempt.id,
        question_id: result.questionId,
        selected_index: result.selectedIndex,
        is_correct: result.isCorrect,
      })),
    );

    if (answersError) {
      console.error("[attempts] answers insert failed", answersError);
      // The attempt row without answers would skew analytics — remove it.
      await supabase.from("attempts").delete().eq("id", attempt.id);
      return NextResponse.json(
        { error: "Your score could not be saved. Please try again." },
        { status: 500 },
      );
    }

    const topicStats = aggregateTopics(
      results.map((result) => ({
        is_correct: result.isCorrect,
        questions: { topic: result.topic },
      })),
    );

    return NextResponse.json({
      attemptId: attempt.id,
      score,
      total: questionRows.length,
      results,
      weakTopics: topicStats
        .filter((topic) => topic.accuracy < 100)
        .slice(0, 6)
        .map(({ topic, accuracy, total }) => ({ topic, accuracy, total })),
    });
  } catch (error) {
    console.error("[attempts] unexpected", error);
    return NextResponse.json(
      { error: "Something went wrong while saving your attempt. Please try again." },
      { status: 500 },
    );
  }
}
