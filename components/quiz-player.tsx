"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { toast } from "sonner";
import {
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  LayoutDashboard,
  Loader2,
  RotateCcw,
  Sparkles,
  Target,
  XCircle,
} from "lucide-react";
import {
  cn,
  type AttemptResult,
  type QuizQuestionPublic,
} from "@/lib/utils";
import { percentage, scoreLabel } from "@/lib/stats";

const LETTERS = ["A", "B", "C", "D"];

function ScoreRing({ pct, tone }: { pct: number; tone: string }) {
  const radius = 52;
  const circumference = 2 * Math.PI * radius;
  const dash = (circumference * pct) / 100;

  return (
    <div className="relative grid size-32 shrink-0 place-items-center">
      <svg viewBox="0 0 120 120" className="size-32 -rotate-90">
        <circle cx="60" cy="60" r={radius} fill="none" stroke="#1e293b" strokeWidth="9" />
        <circle
          cx="60"
          cy="60"
          r={radius}
          fill="none"
          stroke="currentColor"
          strokeWidth="9"
          strokeLinecap="round"
          strokeDasharray={`${dash} ${circumference}`}
          className={tone}
        />
      </svg>
      <div className="absolute text-center">
        <p className="text-3xl font-semibold text-slate-50">{pct}%</p>
        <p className="font-mono text-[10px] tracking-widest text-slate-500 uppercase">score</p>
      </div>
    </div>
  );
}

export function QuizPlayer({
  quiz,
  questions,
}: {
  quiz: { id: string; title: string };
  questions: QuizQuestionPublic[];
}) {
  const [current, setCurrent] = useState(0);
  const [answers, setAnswers] = useState<Record<string, number>>({});
  const [submitting, setSubmitting] = useState(false);
  const [result, setResult] = useState<AttemptResult | null>(null);

  const answeredCount = Object.keys(answers).length;
  const question = questions[current];
  const allAnswered = answeredCount === questions.length;

  const questionById = useMemo(
    () => new Map(questions.map((q) => [q.id, q])),
    [questions],
  );

  async function submit() {
    if (!allAnswered || submitting) return;
    setSubmitting(true);

    try {
      const response = await fetch("/api/attempts", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          quizId: quiz.id,
          answers: questions.map((q) => ({
            questionId: q.id,
            selectedIndex: answers[q.id],
          })),
        }),
      });
      const data = (await response.json().catch(() => ({}))) as AttemptResult & {
        error?: string;
      };

      if (!response.ok) {
        throw new Error(data.error || "Could not save your attempt. Please try again.");
      }

      setResult(data);
      window.scrollTo({ top: 0, behavior: "smooth" });
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Could not save your attempt.");
    } finally {
      setSubmitting(false);
    }
  }

  function retake() {
    setAnswers({});
    setCurrent(0);
    setResult(null);
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  if (result) {
    const pct = percentage(result.score, result.total);
    const { label, tone } = scoreLabel(pct);

    return (
      <div className="space-y-5">
        <section className="glass rounded-2xl p-5 sm:p-7">
          <div className="flex flex-col items-start gap-6 sm:flex-row sm:items-center">
            <ScoreRing pct={pct} tone={tone} />
            <div className="min-w-0 flex-1">
              <p className="font-mono text-[10px] tracking-[0.2em] text-slate-500 uppercase">
                Attempt saved
              </p>
              <h1 className={cn("mt-1 text-2xl font-semibold tracking-tight", tone)}>
                {label}: {result.score} / {result.total}
              </h1>
              <p className="mt-1.5 truncate text-sm text-slate-400">{quiz.title}</p>

              {result.weakTopics.length > 0 ? (
                <div className="mt-4">
                  <p className="text-[11px] font-medium tracking-wide text-slate-500 uppercase">
                    Revise next
                  </p>
                  <div className="mt-2 flex flex-wrap gap-1.5">
                    {result.weakTopics.map((topic) => (
                      <span
                        key={topic.topic}
                        className="inline-flex items-center gap-1.5 rounded-full border border-amber-500/25 bg-amber-500/10 px-2.5 py-1 text-[11px] text-amber-200"
                      >
                        <Target className="size-3" />
                        {topic.topic}
                        <span className="font-mono text-[10px] text-amber-300/80">
                          {topic.accuracy}%
                        </span>
                      </span>
                    ))}
                  </div>
                </div>
              ) : (
                <p className="mt-3 inline-flex items-center gap-1.5 rounded-full border border-emerald-500/25 bg-emerald-500/10 px-2.5 py-1 text-[11px] text-emerald-200">
                  <Sparkles className="size-3" />
                  No weak topics in this attempt.
                </p>
              )}
            </div>
          </div>

          <div className="mt-6 flex flex-col gap-2.5 border-t border-slate-800/80 pt-5 sm:flex-row">
            <button
              type="button"
              onClick={retake}
              className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-slate-800 px-4 py-2.5 text-sm font-medium text-slate-300 transition hover:border-slate-700 hover:bg-slate-800/60 hover:text-white"
            >
              <RotateCcw className="size-4" />
              Retake
            </button>
            <Link
              href="/library"
              className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-slate-800 px-4 py-2.5 text-sm font-medium text-slate-300 transition hover:border-slate-700 hover:bg-slate-800/60 hover:text-white"
            >
              Library
            </Link>
            <Link
              href="/dashboard"
              className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-indigo-500 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-indigo-400"
            >
              <LayoutDashboard className="size-4" />
              Dashboard
            </Link>
          </div>
        </section>

        <section className="space-y-3">
          <h2 className="px-1 text-sm font-semibold text-slate-200">
            Review answers
            <span className="ml-2 font-mono text-[11px] font-normal text-slate-500">
              explanations from your notes
            </span>
          </h2>

          {result.results.map((item, index) => {
            const source = questionById.get(item.questionId);
            if (!source) return null;
            const wasCorrect = item.isCorrect;

            return (
              <article
                key={item.questionId}
                className="glass rounded-2xl p-5"
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-center gap-2">
                    <span
                      className={cn(
                        "grid size-6 place-items-center rounded-lg font-mono text-[11px]",
                        wasCorrect
                          ? "bg-emerald-500/15 text-emerald-300"
                          : "bg-rose-500/15 text-rose-300",
                      )}
                    >
                      {index + 1}
                    </span>
                    <span className="rounded-full border border-slate-800 bg-slate-900/60 px-2 py-0.5 text-[10px] text-slate-400">
                      {item.topic}
                    </span>
                  </div>
                  {wasCorrect ? (
                    <span className="inline-flex items-center gap-1 text-[11px] font-medium text-emerald-400">
                      <CheckCircle2 className="size-3.5" /> Correct
                    </span>
                  ) : (
                    <span className="inline-flex items-center gap-1 text-[11px] font-medium text-rose-400">
                      <XCircle className="size-3.5" /> Wrong
                    </span>
                  )}
                </div>

                <p className="mt-3 text-sm font-medium text-slate-100">{source.question}</p>

                <div className="mt-3 space-y-1.5">
                  {source.options.map((option, optionIndex) => {
                    const isCorrect = optionIndex === item.correctIndex;
                    const isSelected = optionIndex === item.selectedIndex;
                    return (
                      <div
                        key={optionIndex}
                        className={cn(
                          "flex items-center gap-2.5 rounded-lg border px-3 py-1.5 text-[13px]",
                          isCorrect
                            ? "border-emerald-500/30 bg-emerald-500/10 text-emerald-100"
                            : isSelected
                              ? "border-rose-500/30 bg-rose-500/10 text-rose-100"
                              : "border-slate-800/70 bg-slate-950/40 text-slate-400",
                        )}
                      >
                        <span className="font-mono text-[10px] text-slate-500">
                          {LETTERS[optionIndex]}
                        </span>
                        <span className="flex-1">{option}</span>
                        {isCorrect && <CheckCircle2 className="size-3.5 text-emerald-400" />}
                        {isSelected && !isCorrect && (
                          <XCircle className="size-3.5 text-rose-400" />
                        )}
                      </div>
                    );
                  })}
                </div>

                <p className="mt-3 rounded-xl border border-slate-800/80 bg-slate-950/50 px-3 py-2.5 text-xs leading-relaxed text-slate-400">
                  <span className="font-medium text-slate-300">Why: </span>
                  {item.explanation}
                </p>
              </article>
            );
          })}
        </section>
      </div>
    );
  }

  return (
    <div className="grid gap-5 lg:grid-cols-[1fr_260px]">
      <section className="glass rounded-2xl p-5 sm:p-7">
        <div className="flex items-center justify-between gap-3">
          <span className="rounded-full border border-indigo-500/25 bg-indigo-500/10 px-2.5 py-1 text-[11px] text-indigo-200">
            {question.topic}
          </span>
          <span className="font-mono text-[11px] text-slate-500">
            {current + 1} / {questions.length}
          </span>
        </div>

        <div className="mt-3 h-1 w-full overflow-hidden rounded-full bg-slate-800">
          <div
            className="h-full rounded-full bg-gradient-to-r from-indigo-500 to-violet-400 transition-all duration-300"
            style={{ width: `${((current + 1) / questions.length) * 100}%` }}
          />
        </div>

        <p className="mt-6 text-base leading-relaxed font-medium text-slate-100 sm:text-lg">
          {question.question}
        </p>

        <div className="mt-5 space-y-2">
          {question.options.map((option, index) => {
            const selected = answers[question.id] === index;
            return (
              <button
                key={index}
                type="button"
                aria-pressed={selected}
                onClick={() =>
                  setAnswers((previous) => ({ ...previous, [question.id]: index }))
                }
                className={cn(
                  "flex w-full items-center gap-3 rounded-xl border px-3.5 py-3 text-left text-sm transition focus-visible:ring-2 focus-visible:ring-indigo-500/60 focus-visible:outline-none",
                  selected
                    ? "border-indigo-500/60 bg-indigo-500/10 text-slate-50"
                    : "border-slate-800 bg-slate-950/40 text-slate-300 hover:border-slate-700 hover:bg-slate-900/60",
                )}
              >
                <span
                  className={cn(
                    "grid size-7 shrink-0 place-items-center rounded-lg font-mono text-[11px]",
                    selected
                      ? "bg-indigo-500 text-white"
                      : "bg-slate-800/80 text-slate-400",
                  )}
                >
                  {LETTERS[index]}
                </span>
                <span className="flex-1">{option}</span>
              </button>
            );
          })}
        </div>

        <div className="mt-6 flex items-center justify-between border-t border-slate-800/80 pt-4">
          <button
            type="button"
            onClick={() => setCurrent((c) => Math.max(0, c - 1))}
            disabled={current === 0}
            className="inline-flex items-center gap-1.5 rounded-lg px-3 py-2 text-xs font-medium text-slate-400 transition hover:bg-slate-800/60 hover:text-white disabled:cursor-not-allowed disabled:opacity-40"
          >
            <ArrowLeft className="size-3.5" />
            Previous
          </button>
          <button
            type="button"
            onClick={() => setCurrent((c) => Math.min(questions.length - 1, c + 1))}
            disabled={current === questions.length - 1}
            className="inline-flex items-center gap-1.5 rounded-lg px-3 py-2 text-xs font-medium text-slate-400 transition hover:bg-slate-800/60 hover:text-white disabled:cursor-not-allowed disabled:opacity-40"
          >
            Next
            <ArrowRight className="size-3.5" />
          </button>
        </div>
      </section>

      <aside className="glass h-fit rounded-2xl p-4 lg:sticky lg:top-20">
        <div className="flex items-center justify-between">
          <p className="text-[11px] font-medium tracking-wide text-slate-400 uppercase">
            Questions
          </p>
          <span className="font-mono text-[11px] text-slate-500">
            {answeredCount}/{questions.length}
          </span>
        </div>

        <div className="mt-3 flex flex-wrap gap-1.5">
          {questions.map((q, index) => {
            const answered = answers[q.id] !== undefined;
            const active = index === current;
            return (
              <button
                key={q.id}
                type="button"
                onClick={() => setCurrent(index)}
                aria-label={`Go to question ${index + 1}`}
                className={cn(
                  "grid size-8 place-items-center rounded-lg font-mono text-[11px] transition focus-visible:ring-2 focus-visible:ring-indigo-500/60 focus-visible:outline-none",
                  active
                    ? "bg-indigo-500 text-white"
                    : answered
                      ? "border border-indigo-500/25 bg-indigo-500/10 text-indigo-200"
                      : "border border-slate-800 bg-slate-950/50 text-slate-500 hover:border-slate-700",
                )}
              >
                {index + 1}
              </button>
            );
          })}
        </div>

        <button
          type="button"
          onClick={submit}
          disabled={!allAnswered || submitting}
          className="mt-4 flex w-full items-center justify-center gap-1.5 rounded-xl bg-indigo-500 py-2.5 text-sm font-semibold text-white transition hover:bg-indigo-400 focus-visible:ring-2 focus-visible:ring-indigo-400 focus-visible:outline-none disabled:cursor-not-allowed disabled:opacity-45"
        >
          {submitting ? (
            <>
              <Loader2 className="size-4 animate-spin" />
              Scoring…
            </>
          ) : (
            "Submit attempt"
          )}
        </button>

        <p className="mt-2.5 text-center text-[11px] leading-relaxed text-slate-500">
          {allAnswered
            ? "Score is saved to your dashboard."
            : `Answer ${questions.length - answeredCount} more question${
                questions.length - answeredCount === 1 ? "" : "s"
              } to submit.`}
        </p>
      </aside>
    </div>
  );
}
