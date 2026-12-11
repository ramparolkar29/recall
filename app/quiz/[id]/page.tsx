import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import { AppHeader } from "@/components/app-header";
import { QuizPlayer } from "@/components/quiz-player";
import { SetupNotice } from "@/components/setup-notice";
import { isSupabaseConfigured } from "@/lib/env";
import { createClient } from "@/lib/supabase/server";
import type { QuizQuestionPublic } from "@/lib/utils";

export const dynamic = "force-dynamic";

type QuestionRow = {
  id: string;
  order_index: number;
  topic: string;
  question: string;
  options: unknown;
};

export default async function QuizPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  if (!isSupabaseConfigured()) {
    return (
      <div className="flex min-h-dvh items-center justify-center">
        <SetupNotice />
      </div>
    );
  }

  const { id } = await params;
  if (!/^[0-9a-f-]{36}$/i.test(id)) notFound();

  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) redirect(`/login?next=/quiz/${id}`);

  const [profileResult, quizResult] = await Promise.all([
    supabase.from("profiles").select("full_name").eq("id", user.id).maybeSingle(),
    supabase.from("quizzes").select("id, title, question_count, created_at").eq("id", id).maybeSingle(),
  ]);

  if (quizResult.error) {
    console.error("[quiz] lookup failed", quizResult.error);
  }
  const quiz = quizResult.data;
  if (!quiz) notFound();

  const { data: questionRows, error: questionsError } = await supabase
    .from("questions")
    .select("id, order_index, topic, question, options")
    .eq("quiz_id", id)
    .order("order_index", { ascending: true });

  if (questionsError) {
    console.error("[quiz] questions failed", questionsError);
  }
  if (!questionRows?.length) notFound();

  const questions: QuizQuestionPublic[] = (questionRows as QuestionRow[])
    .map((row) => ({
      id: row.id,
      order_index: row.order_index,
      topic: row.topic,
      question: row.question,
      options: Array.isArray(row.options) ? (row.options as string[]) : [],
    }))
    .filter((row) => row.options.length === 4);

  if (!questions.length) notFound();

  return (
    <div className="min-h-dvh">
      <AppHeader
        email={user.email ?? ""}
        name={(profileResult.data?.full_name as string | null) ?? null}
      />

      <main className="mx-auto w-full max-w-5xl px-4 py-7 sm:px-6">
        <div className="mb-5 flex flex-col gap-3">
          <Link
            href="/library"
            className="inline-flex w-fit items-center gap-1.5 text-xs text-slate-500 transition hover:text-slate-900"
          >
            <ArrowLeft className="size-3.5" />
            Back to library
          </Link>

          <div className="flex flex-col gap-1 sm:flex-row sm:items-end sm:justify-between">
            <div className="min-w-0">
              <p className="font-mono text-[10px] tracking-[0.2em] text-indigo-600 uppercase">
                Practice quiz
              </p>
              <h1 className="mt-1 truncate text-xl font-semibold tracking-tight text-slate-900 sm:text-2xl">
                {quiz.title}
              </h1>
            </div>
            <p className="font-mono text-[11px] text-slate-500">
              {questions.length} questions · answers saved per attempt
            </p>
          </div>
        </div>

        <QuizPlayer quiz={{ id: quiz.id, title: quiz.title }} questions={questions} />
      </main>
    </div>
  );
}
