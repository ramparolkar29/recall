import Link from "next/link";
import { redirect } from "next/navigation";
import {
  ArrowRight,
  BarChart3,
  BookOpen,
  FileText,
  Sparkles,
  Target,
  TrendingUp,
  Upload,
} from "lucide-react";
import { AppHeader } from "@/components/app-header";
import { SetupNotice } from "@/components/setup-notice";
import { isSupabaseConfigured } from "@/lib/env";
import { aggregateTopics, formatDate, percentage, scoreLabel } from "@/lib/stats";
import { createClient } from "@/lib/supabase/server";

export const dynamic = "force-dynamic";

type AttemptRow = {
  id: string;
  quiz_id: string;
  score: number;
  total: number;
  created_at: string;
  quizzes: { title: string } | { title: string }[] | null;
};

type AnswerRow = {
  is_correct: boolean;
  questions: { topic: string } | { topic: string }[] | null;
};

function quizTitle(row: AttemptRow): string {
  const q = row.quizzes;
  if (!q) return "Quiz";
  if (Array.isArray(q)) return q[0]?.title ?? "Quiz";
  return q.title ?? "Quiz";
}

export default async function DashboardPage() {
  if (!isSupabaseConfigured()) {
    return (
      <div className="min-h-dvh">
        <div className="flex min-h-dvh items-center justify-center">
          <SetupNotice />
        </div>
      </div>
    );
  }

  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) redirect("/login?next=/dashboard");

  const [profileResult, docsResult, quizzesResult, attemptsResult, answersResult] =
    await Promise.all([
      supabase.from("profiles").select("full_name").eq("id", user.id).maybeSingle(),
      supabase
        .from("documents")
        .select("id", { count: "exact", head: true })
        .eq("user_id", user.id),
      supabase
        .from("quizzes")
        .select("id", { count: "exact", head: true })
        .eq("user_id", user.id),
      supabase
        .from("attempts")
        .select("id, quiz_id, score, total, created_at, quizzes(title)")
        .order("created_at", { ascending: false })
        .limit(200),
      supabase
        .from("attempt_answers")
        .select("is_correct, questions(topic)")
        .order("created_at", { ascending: false })
        .limit(2000),
    ]);

  const dataError =
    docsResult.error || quizzesResult.error || attemptsResult.error || answersResult.error;

  const attempts = (attemptsResult.data ?? []) as unknown as AttemptRow[];
  const answers = (answersResult.data ?? []) as unknown as AnswerRow[];
  const documentCount = docsResult.count ?? 0;
  const quizCount = quizzesResult.count ?? 0;

  const average =
    attempts.length > 0
      ? Math.round(
          attempts.reduce((sum, a) => sum + percentage(a.score, a.total), 0) / attempts.length,
        )
      : 0;

  const weakTopics = aggregateTopics(answers).filter((t) => t.accuracy < 100).slice(0, 6);
  const recentAttempts = attempts.slice(0, 5);
  const fullName = (profileResult.data?.full_name as string | null) ?? "";
  const firstName = fullName.trim().split(/\s+/)[0] || user.email?.split("@")[0] || "there";

  const stats = [
    {
      label: "Documents",
      value: String(documentCount),
      hint: documentCount === 0 ? "Upload your first PDF" : "in your private library",
      icon: FileText,
    },
    {
      label: "Quizzes",
      value: String(quizCount),
      hint: quizCount === 0 ? "Generate one from a document" : "generated from your notes",
      icon: Sparkles,
    },
    {
      label: "Avg. score",
      value: attempts.length ? `${average}%` : "—",
      hint: attempts.length ? `across ${attempts.length} attempt${attempts.length === 1 ? "" : "s"}` : "take a quiz to see this",
      icon: TrendingUp,
    },
  ];

  return (
    <div className="min-h-dvh">
      <AppHeader email={user.email ?? ""} name={fullName} />

      <main className="mx-auto w-full max-w-6xl px-4 py-8 sm:px-6">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="font-mono text-[10px] tracking-[0.2em] text-indigo-300 uppercase">
              Dashboard
            </p>
            <h1 className="mt-1.5 text-2xl font-semibold tracking-tight text-slate-50">
              Hi {firstName}
            </h1>
            <p className="mt-1 text-sm text-slate-400">
              {attempts.length
                ? "Your weak topics update every time you submit an attempt."
                : "Upload notes, generate a quiz, and your weak-topic report builds itself."}
            </p>
          </div>
          <Link
            href="/library"
            className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-indigo-500 px-4 py-2.5 text-sm font-semibold text-white shadow-lg shadow-indigo-500/20 transition hover:bg-indigo-400"
          >
            <Upload className="size-4" />
            Upload notes
          </Link>
        </div>

        {dataError && (
          <div className="mt-5 rounded-xl border border-rose-500/25 bg-rose-500/10 px-4 py-3 text-xs leading-relaxed text-rose-200">
            Some dashboard data could not be loaded. If this keeps happening, confirm that{" "}
            <code className="font-mono">supabase/schema.sql</code> was run in your Supabase
            project.
          </div>
        )}

        {documentCount === 0 && (
          <div className="glass mt-5 flex flex-col items-start gap-4 rounded-2xl border-indigo-500/20 p-5 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex items-start gap-3">
              <span className="grid size-10 shrink-0 place-items-center rounded-xl border border-indigo-500/25 bg-indigo-500/10 text-indigo-300">
                <BookOpen className="size-5" />
              </span>
              <div>
                <p className="text-sm font-semibold text-slate-100">
                  Start with one real PDF
                </p>
                <p className="mt-1 text-xs leading-relaxed text-slate-400">
                  Any text-based chapter from your syllabus. 4 MB max — the text is
                  extracted, and only you can read it.
                </p>
              </div>
            </div>
            <Link
              href="/library"
              className="inline-flex shrink-0 items-center gap-1.5 rounded-xl border border-indigo-500/30 bg-indigo-500/10 px-4 py-2 text-sm font-medium text-indigo-200 transition hover:bg-indigo-500/20"
            >
              Open library
              <ArrowRight className="size-4" />
            </Link>
          </div>
        )}

        <div className="mt-6 grid grid-cols-1 gap-3 sm:grid-cols-3">
          {stats.map((stat) => (
            <div key={stat.label} className="glass rounded-2xl p-5">
              <div className="flex items-center justify-between">
                <span className="font-mono text-[10px] tracking-[0.18em] text-slate-500 uppercase">
                  {stat.label}
                </span>
                <stat.icon className="size-4 text-indigo-300/80" />
              </div>
              <p className="mt-3 text-3xl font-semibold tracking-tight text-slate-50">
                {stat.value}
              </p>
              <p className="mt-1 text-[11px] text-slate-500">{stat.hint}</p>
            </div>
          ))}
        </div>

        <div className="mt-6 grid gap-4 lg:grid-cols-[1.1fr_0.9fr]">
          {/* Weak topics */}
          <section className="glass rounded-2xl p-5 sm:p-6">
            <div className="flex items-center justify-between">
              <h2 className="flex items-center gap-2 text-sm font-semibold text-slate-100">
                <Target className="size-4 text-amber-300" />
                Weak topics
              </h2>
              <span className="font-mono text-[10px] tracking-wider text-slate-600 uppercase">
                weakest first
              </span>
            </div>

            {weakTopics.length === 0 ? (
              <div className="mt-6 rounded-xl border border-dashed border-slate-800 px-4 py-10 text-center">
                <BarChart3 className="mx-auto size-6 text-slate-600" />
                <p className="mt-3 text-sm text-slate-400">
                  {attempts.length
                    ? "Nicely done — no topic is below 100% yet in recent attempts."
                    : "Take a quiz and accuracy per topic will appear here."}
                </p>
                <Link
                  href="/library"
                  className="mt-3 inline-flex items-center gap-1.5 text-xs font-medium text-indigo-300 transition hover:text-indigo-200"
                >
                  Go to library <ArrowRight className="size-3.5" />
                </Link>
              </div>
            ) : (
              <ul className="mt-5 space-y-4">
                {weakTopics.map((topic) => {
                  const tone =
                    topic.accuracy < 50
                      ? "bg-rose-400"
                      : topic.accuracy < 70
                        ? "bg-amber-400"
                        : "bg-indigo-400";
                  return (
                    <li key={topic.topic}>
                      <div className="flex items-center justify-between gap-3 text-xs">
                        <span className="truncate font-medium text-slate-200">
                          {topic.topic}
                        </span>
                        <span className="shrink-0 font-mono text-[11px] text-slate-400">
                          {topic.correct}/{topic.total} · {topic.accuracy}%
                        </span>
                      </div>
                      <div className="mt-1.5 h-1.5 w-full overflow-hidden rounded-full bg-slate-800/80">
                        <div
                          className={`h-full rounded-full ${tone}`}
                          style={{ width: `${Math.max(4, topic.accuracy)}%` }}
                        />
                      </div>
                    </li>
                  );
                })}
              </ul>
            )}
          </section>

          {/* Recent attempts */}
          <section className="glass rounded-2xl p-5 sm:p-6">
            <div className="flex items-center justify-between">
              <h2 className="text-sm font-semibold text-slate-100">Recent attempts</h2>
              <span className="font-mono text-[10px] tracking-wider text-slate-600 uppercase">
                last {recentAttempts.length || 0}
              </span>
            </div>

            {recentAttempts.length === 0 ? (
              <div className="mt-6 rounded-xl border border-dashed border-slate-800 px-4 py-10 text-center">
                <Sparkles className="mx-auto size-6 text-slate-600" />
                <p className="mt-3 text-sm text-slate-400">
                  No attempts yet. Generate a quiz and submit one to start your history.
                </p>
              </div>
            ) : (
              <ul className="mt-4 divide-y divide-slate-800/70">
                {recentAttempts.map((attempt) => {
                  const pct = percentage(attempt.score, attempt.total);
                  const { tone } = scoreLabel(pct);
                  return (
                    <li key={attempt.id}>
                      <Link
                        href={`/quiz/${attempt.quiz_id}`}
                        className="flex items-center justify-between gap-3 py-3 transition hover:opacity-90"
                      >
                        <div className="min-w-0">
                          <p className="truncate text-[13px] font-medium text-slate-200">
                            {quizTitle(attempt)}
                          </p>
                          <p className="mt-0.5 font-mono text-[10px] text-slate-500">
                            {formatDate(attempt.created_at)}
                          </p>
                        </div>
                        <div className="flex shrink-0 items-center gap-2">
                          <span className={`text-sm font-semibold ${tone}`}>{pct}%</span>
                          <span className="font-mono text-[10px] text-slate-500">
                            {attempt.score}/{attempt.total}
                          </span>
                        </div>
                      </Link>
                    </li>
                  );
                })}
              </ul>
            )}
          </section>
        </div>
      </main>
    </div>
  );
}
