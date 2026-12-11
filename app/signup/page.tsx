import Link from "next/link";
import { ArrowLeft, ShieldCheck, Sparkles, Target } from "lucide-react";
import { AuthForm } from "@/components/auth-form";
import { Logo } from "@/components/logo";
import { isSupabaseConfigured } from "@/lib/env";

export default function SignupPage() {
  const configured = isSupabaseConfigured();

  return (
    <div className="relative grid min-h-dvh lg:grid-cols-2">
      <div className="pointer-events-none absolute inset-0 -z-10">
        <div className="absolute inset-x-0 top-0 h-[420px] bg-[radial-gradient(ellipse_55%_50%_at_50%_-10%,rgba(79,70,229,0.18),transparent_70%)]" />
        <div className="grid-veil absolute inset-x-0 top-0 h-[480px]" />
      </div>

      {/* Form side */}
      <main className="flex flex-col px-4 py-10 sm:px-8 lg:items-center lg:justify-center">
        <div className="mx-auto w-full max-w-sm">
          <div className="mb-8 flex items-center justify-between lg:hidden">
            <Logo />
          </div>

          <Link
            href="/"
            className="mb-8 inline-flex items-center gap-1.5 text-xs text-slate-500 transition hover:text-slate-300"
          >
            <ArrowLeft className="size-3.5" />
            Back to home
          </Link>

          <h1 className="text-2xl font-semibold tracking-tight text-slate-50">
            Create your account
          </h1>
          <p className="mt-1.5 mb-6 text-sm text-slate-400">
            Free to start. Your uploads are visible only to you.
          </p>

          <div className="glass rounded-2xl p-5 sm:p-6">
            <AuthForm mode="signup" configured={configured} />
          </div>

          <p className="mt-6 text-center font-mono text-[10px] tracking-wide text-slate-600">
            Where does my data come from? Only the PDFs you upload.
          </p>
        </div>
      </main>

      {/* Marketing side */}
      <aside className="hidden border-l border-slate-800/60 bg-slate-950/40 p-12 lg:flex lg:flex-col lg:justify-between">
        <div className="flex justify-end">
          <Logo />
        </div>

        <div className="max-w-md">
          <h2 className="text-3xl font-semibold tracking-tight text-slate-100">
            Study with <span className="text-gradient">feedback</span>, not hope.
          </h2>
          <p className="mt-4 text-sm leading-relaxed text-slate-400">
            Every quiz is generated from a real PDF you uploaded. Every score is computed
            from a real attempt. The weak-topic report is your revision plan.
          </p>

          <ul className="mt-8 space-y-5 text-sm text-slate-300">
            <li className="flex items-start gap-3">
              <span className="mt-0.5 grid size-7 shrink-0 place-items-center rounded-lg border border-indigo-500/25 bg-indigo-500/10 text-indigo-300">
                <Sparkles className="size-3.5" />
              </span>
              Ten questions per quiz, each with an explanation grounded in your notes.
            </li>
            <li className="flex items-start gap-3">
              <span className="mt-0.5 grid size-7 shrink-0 place-items-center rounded-lg border border-indigo-500/25 bg-indigo-500/10 text-indigo-300">
                <Target className="size-3.5" />
              </span>
              Accuracy per topic, sorted weakest-first — revise in the right order.
            </li>
            <li className="flex items-start gap-3">
              <span className="mt-0.5 grid size-7 shrink-0 place-items-center rounded-lg border border-emerald-500/25 bg-emerald-500/10 text-emerald-300">
                <ShieldCheck className="size-3.5" />
              </span>
              Row Level Security everywhere: your data never crosses accounts.
            </li>
          </ul>
        </div>

        <p className="font-mono text-[11px] text-slate-600">
          No dummy data. No demo mode. Your notes, your quizzes.
        </p>
      </aside>
    </div>
  );
}
