import Link from "next/link";
import { ArrowLeft, ShieldCheck, Sparkles, Target } from "lucide-react";
import { AuthForm } from "@/components/auth-form";
import { Logo } from "@/components/logo";
import { isSupabaseConfigured } from "@/lib/env";

export default function SignupPage() {
  const configured = isSupabaseConfigured();

  return (
    <div className="grid min-h-dvh lg:grid-cols-2">
      {/* Form side */}
      <main className="flex flex-col bg-white px-4 py-10 sm:px-8 lg:items-center lg:justify-center">
        <div className="mx-auto w-full max-w-sm">
          <div className="mb-8 flex items-center justify-between">
            <Logo />
          </div>

          <Link
            href="/"
            className="mb-8 inline-flex items-center gap-1.5 text-xs text-slate-500 transition hover:text-slate-900"
          >
            <ArrowLeft className="size-3.5" />
            Back to home
          </Link>

          <h1 className="text-2xl font-semibold tracking-tight text-slate-900">
            Create your account
          </h1>
          <p className="mt-1.5 mb-6 text-sm text-slate-600">
            Free to start. Your uploads are visible only to you.
          </p>

          <AuthForm mode="signup" configured={configured} />

          <p className="mt-6 text-center font-mono text-[10px] tracking-wide text-slate-400">
            Where does my data come from? Only the PDFs you upload.
          </p>
        </div>
      </main>

      {/* Gradient side */}
      <aside className="stripe-gradient relative hidden overflow-hidden p-12 lg:flex lg:flex-col lg:justify-between">
        <div className="pointer-events-none absolute inset-0 bg-[linear-gradient(115deg,rgba(255,255,255,0.22)_0%,transparent_38%,rgba(15,23,42,0.14)_100%)]" />

        <div className="relative flex justify-end">
          <Logo onGradient />
        </div>

        <div className="relative max-w-md">
          <h2 className="text-3xl leading-tight font-semibold tracking-tight text-white">
            Study with feedback, not hope.
          </h2>
          <p className="mt-4 text-sm leading-relaxed text-white/85">
            Every quiz is generated from a real PDF you uploaded. Every score is computed
            from a real attempt. The weak-topic report is your revision plan.
          </p>

          <ul className="mt-8 space-y-5 text-sm text-white/95">
            <li className="flex items-start gap-3">
              <span className="mt-0.5 grid size-7 shrink-0 place-items-center rounded-lg border border-white/30 bg-white/20 text-white">
                <Sparkles className="size-3.5" />
              </span>
              Ten questions per quiz, each with an explanation grounded in your notes.
            </li>
            <li className="flex items-start gap-3">
              <span className="mt-0.5 grid size-7 shrink-0 place-items-center rounded-lg border border-white/30 bg-white/20 text-white">
                <Target className="size-3.5" />
              </span>
              Accuracy per topic, sorted weakest-first — revise in the right order.
            </li>
            <li className="flex items-start gap-3">
              <span className="mt-0.5 grid size-7 shrink-0 place-items-center rounded-lg border border-white/30 bg-white/20 text-white">
                <ShieldCheck className="size-3.5" />
              </span>
              Row Level Security everywhere: your data never crosses accounts.
            </li>
          </ul>
        </div>

        <p className="relative font-mono text-[11px] text-white/70">
          No dummy data. No demo mode. Your notes, your quizzes.
        </p>
      </aside>
    </div>
  );
}