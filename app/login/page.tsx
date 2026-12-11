import Link from "next/link";
import { ArrowLeft, BarChart3, CheckCircle2, FileText, Sparkles } from "lucide-react";
import { AuthForm } from "@/components/auth-form";
import { Logo } from "@/components/logo";
import { isSupabaseConfigured } from "@/lib/env";

const bullets = [
  { icon: FileText, text: "Upload text-based PDF notes — private to your account." },
  { icon: Sparkles, text: "Ten AI questions with explanations, written from your notes." },
  { icon: BarChart3, text: "Weak-topic tracking that gets sharper with every attempt." },
];

export default async function LoginPage({
  searchParams,
}: {
  searchParams: Promise<{ next?: string; error?: string }>;
}) {
  const { next, error } = await searchParams;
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

          <h1 className="text-2xl font-semibold tracking-tight text-slate-900">Welcome back</h1>
          <p className="mt-1.5 mb-6 text-sm text-slate-600">
            Log in to your notes, quizzes and weak-topic report.
          </p>

          {error === "confirm" && (
            <div className="mb-4 flex items-start gap-2.5 rounded-xl border border-amber-200 bg-amber-50 px-3.5 py-3 text-xs leading-relaxed text-amber-800">
              <CheckCircle2 className="mt-0.5 size-4 shrink-0" />
              That confirmation link is invalid or expired. Log in, or sign up again to get a
              fresh link.
            </div>
          )}

          <AuthForm mode="login" next={next} configured={configured} />

          <p className="mt-6 text-center font-mono text-[10px] tracking-wide text-slate-400">
            Protected by Supabase Auth · sessions refreshed on every request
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
            Rereading feels productive. Recall doesn’t.
          </h2>
          <p className="mt-4 text-sm leading-relaxed text-white/85">
            Turn your notes into practice questions, then let the dashboard tell you which
            topics need another pass.
          </p>

          <ul className="mt-8 space-y-4">
            {bullets.map((bullet) => (
              <li key={bullet.text} className="flex items-start gap-3 text-sm text-white/95">
                <span className="mt-0.5 grid size-7 shrink-0 place-items-center rounded-lg border border-white/30 bg-white/20 text-white">
                  <bullet.icon className="size-3.5" />
                </span>
                {bullet.text}
              </li>
            ))}
          </ul>
        </div>

        <p className="relative font-mono text-[11px] text-white/70">
          Built with Next.js, Supabase and your own notes.
        </p>
      </aside>
    </div>
  );
}