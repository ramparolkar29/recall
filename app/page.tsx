import Link from "next/link";
import {
  ArrowRight,
  BarChart3,
  CheckCircle2,
  FileText,
  ShieldCheck,
  Sparkles,
  Target,
  Upload,
  Zap,
} from "lucide-react";
import { SiteHeader } from "@/components/site-header";
import { isSupabaseConfigured } from "@/lib/env";
import { createClient } from "@/lib/supabase/server";

async function currentUserEmail(): Promise<string | null> {
  if (!isSupabaseConfigured()) return null;
  try {
    const supabase = await createClient();
    const { data } = await supabase.auth.getUser();
    return data.user?.email ?? null;
  } catch {
    return null;
  }
}

const steps = [
  {
    icon: Upload,
    title: "Upload your notes",
    body: "Drop a text-based PDF — lecture notes, a chapter, a cheat-sheet. We extract the text and keep it private to your account.",
  },
  {
    icon: Sparkles,
    title: "AI writes the quiz",
    body: "Ten multiple-choice questions with explanations, written only from your notes — mixing recall and applied questions.",
  },
  {
    icon: Target,
    title: "Fix your weak topics",
    body: "Every attempt is scored per topic. The dashboard shows exactly what to revise before the next exam.",
  },
];

const features = [
  {
    icon: FileText,
    title: "Real PDF parsing",
    body: "Selectable text is extracted server-side with unpdf. Scanned image-only PDFs are rejected with a clear message instead of a broken quiz.",
  },
  {
    icon: Sparkles,
    title: "Explanations, not just answers",
    body: "Each question ships with a short explanation that points back to your notes, so a wrong answer teaches you something.",
  },
  {
    icon: BarChart3,
    title: "Topic-level tracking",
    body: "See accuracy per topic across every attempt — sorted weakest-first, so revision time goes where it actually helps.",
  },
  {
    icon: ShieldCheck,
    title: "Private by default",
    body: "Row Level Security on every table. No other user can read your documents, quizzes or scores — not even by guessing IDs.",
  },
  {
    icon: Zap,
    title: "Gemini or OpenAI",
    body: "A provider-agnostic adapter: run Gemini's free tier by default, or switch to OpenAI with one env change.",
  },
  {
    icon: CheckCircle2,
    title: "No fake data",
    body: "Every quiz comes from a PDF you uploaded and every score from an attempt you took. Nothing is seeded or simulated.",
  },
];

export default async function LandingPage() {
  const email = await currentUserEmail();

  return (
    <div className="relative flex min-h-dvh flex-col overflow-x-clip">
      <div className="pointer-events-none absolute inset-0 -z-10">
        <div className="absolute inset-x-0 top-0 h-[560px] bg-[radial-gradient(ellipse_60%_50%_at_50%_-10%,rgba(79,70,229,0.22),transparent_70%)]" />
        <div className="grid-veil absolute inset-x-0 top-0 h-[640px]" />
      </div>

      <SiteHeader signedIn={Boolean(email)} />

      <main className="flex-1">
        {/* Hero */}
        <section className="mx-auto grid max-w-6xl gap-14 px-4 pt-16 pb-20 sm:px-6 lg:grid-cols-[1.05fr_0.95fr] lg:items-center lg:pt-24">
          <div className="animate-fade-up">
            <p className="inline-flex items-center gap-2 rounded-full border border-indigo-500/25 bg-indigo-500/10 px-3 py-1 font-mono text-[11px] tracking-wider text-indigo-200 uppercase">
              <Sparkles className="size-3.5" />
              Active recall, automated
            </p>

            <h1 className="mt-5 text-4xl leading-[1.06] font-semibold tracking-tight text-slate-50 sm:text-5xl lg:text-6xl">
              Your notes.
              <br />
              <span className="text-gradient">Quizzed.</span> Remembered.
            </h1>

            <p className="mt-5 max-w-xl text-base leading-relaxed text-slate-400 sm:text-lg">
              Upload a PDF of your notes and get a ten-question quiz with explanations.
              Every attempt tracks accuracy per topic, so you spend revision time on what
              you actually keep getting wrong.
            </p>

            <div className="mt-8 flex flex-col gap-3 sm:flex-row">
              <Link
                href={email ? "/library" : "/signup"}
                className="group inline-flex items-center justify-center gap-2 rounded-xl bg-indigo-500 px-5 py-3 text-sm font-semibold text-white shadow-xl shadow-indigo-500/25 transition hover:bg-indigo-400 focus-visible:ring-2 focus-visible:ring-indigo-400 focus-visible:ring-offset-2 focus-visible:ring-offset-slate-950 focus-visible:outline-none"
              >
                {email ? "Upload a PDF" : "Start free"}
                <ArrowRight className="size-4 transition-transform group-hover:translate-x-0.5" />
              </Link>
              <Link
                href="/#how"
                className="inline-flex items-center justify-center gap-2 rounded-xl border border-slate-800 bg-slate-900/50 px-5 py-3 text-sm font-medium text-slate-300 transition hover:border-slate-700 hover:bg-slate-800/60 hover:text-white"
              >
                See how it works
              </Link>
            </div>

            <p className="mt-5 font-mono text-[11px] tracking-wide text-slate-500">
              Next.js · Supabase · Gemini · your notes stay yours
            </p>
          </div>

          {/* Product preview */}
          <div className="relative mx-auto w-full max-w-md lg:max-w-none">
            <div className="absolute -inset-6 -z-10 rounded-[2rem] bg-indigo-500/10 blur-3xl" />

            <div className="glass absolute -top-6 -left-2 hidden w-40 rotate-[-6deg] rounded-2xl p-4 opacity-70 sm:block">
              <div className="flex items-center gap-2 text-[10px] font-medium text-slate-400">
                <FileText className="size-3.5 text-indigo-300" />
                dbms-unit3.pdf
              </div>
              <div className="mt-3 space-y-1.5">
                <div className="h-1.5 w-full rounded bg-slate-700/80" />
                <div className="h-1.5 w-4/5 rounded bg-slate-700/60" />
                <div className="h-1.5 w-11/12 rounded bg-slate-700/50" />
                <div className="h-1.5 w-2/3 rounded bg-slate-700/40" />
              </div>
            </div>

            <div className="glass animate-float-slow relative rounded-2xl p-5 glow-indigo">
              <div className="flex items-center justify-between font-mono text-[10px] tracking-widest text-slate-500 uppercase">
                <span>AI quiz · from your notes</span>
                <span>03 / 10</span>
              </div>

              <div className="mt-3 h-1 w-full overflow-hidden rounded-full bg-slate-800">
                <div className="h-full w-1/3 rounded-full bg-gradient-to-r from-indigo-500 to-violet-400" />
              </div>

              <p className="mt-5 text-[15px] leading-snug font-medium text-slate-100">
                Which normal form removes partial dependency on a composite primary key?
              </p>

              <div className="mt-4 space-y-2 text-[13px]">
                {[
                  { label: "A", text: "1NF" },
                  { label: "B", text: "2NF", selected: true },
                  { label: "C", text: "3NF" },
                  { label: "D", text: "BCNF" },
                ].map((option) => (
                  <div
                    key={option.label}
                    className={`flex items-center gap-3 rounded-xl border px-3 py-2 transition ${
                      option.selected
                        ? "border-indigo-500/50 bg-indigo-500/10 text-slate-100"
                        : "border-slate-800 bg-slate-950/40 text-slate-400"
                    }`}
                  >
                    <span
                      className={`grid size-6 place-items-center rounded-lg font-mono text-[11px] ${
                        option.selected
                          ? "bg-indigo-500 text-white"
                          : "bg-slate-800/80 text-slate-400"
                      }`}
                    >
                      {option.label}
                    </span>
                    {option.text}
                  </div>
                ))}
              </div>

              <div className="mt-4 flex items-start gap-2 rounded-xl border border-emerald-500/20 bg-emerald-500/5 px-3 py-2.5 text-[11px] leading-relaxed text-emerald-300">
                <CheckCircle2 className="mt-0.5 size-3.5 shrink-0" />
                2NF removes partial dependencies on a composite key — straight from Unit 3.
              </div>
            </div>
          </div>
        </section>

        {/* How it works */}
        <section id="how" className="border-t border-slate-800/60 bg-slate-950/40">
          <div className="mx-auto max-w-6xl px-4 py-20 sm:px-6">
            <p className="font-mono text-[11px] tracking-[0.2em] text-indigo-300 uppercase">
              How it works
            </p>
            <h2 className="mt-3 max-w-2xl text-2xl font-semibold tracking-tight text-slate-100 sm:text-3xl">
              Three steps between a PDF and a study session that sticks.
            </h2>

            <div className="mt-10 grid gap-4 md:grid-cols-3">
              {steps.map((step, index) => (
                <div
                  key={step.title}
                  className="glass group rounded-2xl p-6 transition hover:border-indigo-500/30 hover:bg-slate-900/70"
                >
                  <div className="flex items-center justify-between">
                    <span className="grid size-10 place-items-center rounded-xl border border-indigo-500/25 bg-indigo-500/10 text-indigo-300">
                      <step.icon className="size-5" />
                    </span>
                    <span className="font-mono text-[11px] text-slate-600">
                      0{index + 1}
                    </span>
                  </div>
                  <h3 className="mt-4 text-base font-semibold text-slate-100">{step.title}</h3>
                  <p className="mt-2 text-sm leading-relaxed text-slate-400">{step.body}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Features */}
        <section id="features" className="border-t border-slate-800/60">
          <div className="mx-auto max-w-6xl px-4 py-20 sm:px-6">
            <p className="font-mono text-[11px] tracking-[0.2em] text-indigo-300 uppercase">
              Built like a product
            </p>
            <h2 className="mt-3 max-w-2xl text-2xl font-semibold tracking-tight text-slate-100 sm:text-3xl">
              No demo mode, no dummy arrays — every number is earned.
            </h2>

            <div className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {features.map((feature) => (
                <div
                  key={feature.title}
                  className="rounded-2xl border border-slate-800/80 bg-slate-900/40 p-5 transition hover:border-slate-700 hover:bg-slate-900/60"
                >
                  <feature.icon className="size-5 text-indigo-300" />
                  <h3 className="mt-3 text-sm font-semibold text-slate-100">{feature.title}</h3>
                  <p className="mt-1.5 text-[13px] leading-relaxed text-slate-400">
                    {feature.body}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Privacy */}
        <section id="privacy" className="border-t border-slate-800/60 bg-slate-950/40">
          <div className="mx-auto max-w-6xl px-4 py-16 sm:px-6">
            <div className="glass flex flex-col items-start gap-4 rounded-2xl p-6 sm:flex-row sm:items-center sm:justify-between sm:p-8">
              <div className="flex items-start gap-4">
                <span className="grid size-11 shrink-0 place-items-center rounded-xl border border-emerald-500/25 bg-emerald-500/10 text-emerald-300">
                  <ShieldCheck className="size-5" />
                </span>
                <div>
                  <h3 className="text-sm font-semibold text-slate-100">
                    Your notes are visible only to you
                  </h3>
                  <p className="mt-1 max-w-xl text-[13px] leading-relaxed text-slate-400">
                    Documents, quizzes, attempts and answers are all protected by Postgres
                    Row Level Security keyed to your account. Protected routes redirect to
                    login, and API keys never reach the browser.
                  </p>
                </div>
              </div>
              <Link
                href={email ? "/dashboard" : "/signup"}
                className="inline-flex shrink-0 items-center gap-1.5 rounded-xl border border-slate-700 bg-slate-900 px-4 py-2.5 text-sm font-medium text-slate-200 transition hover:bg-slate-800"
              >
                {email ? "Open dashboard" : "Create your account"}
                <ArrowRight className="size-4" />
              </Link>
            </div>
          </div>
        </section>

        {/* Final CTA */}
        <section className="border-t border-slate-800/60">
          <div className="mx-auto max-w-6xl px-4 py-20 text-center sm:px-6">
            <h2 className="mx-auto max-w-2xl text-3xl font-semibold tracking-tight text-slate-50 sm:text-4xl">
              Your next exam starts with <span className="text-gradient">one upload.</span>
            </h2>
            <p className="mx-auto mt-4 max-w-xl text-sm leading-relaxed text-slate-400">
              Grab the PDF you were going to reread anyway. Let Recall turn it into
              questions you can actually practice.
            </p>
            <Link
              href={email ? "/library" : "/signup"}
              className="group mt-8 inline-flex items-center gap-2 rounded-xl bg-indigo-500 px-6 py-3 text-sm font-semibold text-white shadow-xl shadow-indigo-500/25 transition hover:bg-indigo-400"
            >
              {email ? "Upload your notes" : "Get started — it’s free"}
              <ArrowRight className="size-4 transition-transform group-hover:translate-x-0.5" />
            </Link>
          </div>
        </section>
      </main>

      <footer className="border-t border-slate-800/60">
        <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-3 px-4 py-8 text-xs text-slate-500 sm:flex-row sm:px-6">
          <p>Recall — active recall for students.</p>
          <p className="font-mono">Next.js 16 · Supabase · Gemini</p>
        </div>
      </footer>
    </div>
  );
}
