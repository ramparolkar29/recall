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
    <div className="relative grid min-h-dvh lg:grid-cols-2">
      <div className="pointer-events-none absolute inset-0 -z-10">
        <div className="absolute inset-x-0 top-0 h-[420px] bg-[radial-gradient(ellipse_55%_50%_at_50%_-10%,rgba(79,70,229,0.18),transparent_70%)]" />
        <div className="grid-veil absolute inset-x-0 top-0 h-[480px]" />
      </div>

      {/* Marketing side */}
      <aside className="hidden border-r border-slate-800/60 bg-slate-950/40 p-12 lg:flex lg:flex-col lg:justify-between">
        <Logo />

        <div className="max-w-md">
          <h2 className="text-3xl font-semibold tracking-tight text-slate-100">
            Rereading feels productive. <span className="text-gradient">Recall doesn’t.</span>
          </h2>
          <p className="mt-4 text-sm leading-relaxed text-slate-400">
            Turn your notes into practice questions, then let the dashboard tell you
            which topics need another pass.
          </p>

          <ul className="mt-8 space-y-4">
            {bullets.map((bullet) => (
              <li key={bullet.text} className="flex items-start gap-3 text-sm text-slate-300">
                <span className="mt-0.5 grid size-7 shrink-0 place-items-center rounded-lg border border-indigo-500/25 bg-indigo-500/10 text-indigo-300">
                  <bullet.icon className="size-3.5" />
                </span>
                {bullet.text}
              </li>
            ))}
          </ul>
        </div>

        <p className="font-mono text-[11px] text-slate-600">
          Built with Next.js, Supabase and your own notes.
        </p>
      </aside>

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

          <h1 className="text-2xl font-semibold tracking-tight text-slate-50">Welcome back</h1>
          <p className="mt-1.5 mb-6 text-sm text-slate-400">
            Log in to your notes, quizzes and weak-topic report.
          </p>

          {error === "confirm" && (
            <div className="mb-4 flex items-start gap-2.5 rounded-xl border border-amber-500/25 bg-amber-500/10 px-3.5 py-3 text-xs leading-relaxed text-amber-200">
              <CheckCircle2 className="mt-0.5 size-4 shrink-0" />
              That confirmation link is invalid or expired. Log in, or sign up again to get a
              fresh link.
            </div>
          )}

          <div className="glass rounded-2xl p-5 sm:p-6">
            <AuthForm mode="login" next={next} configured={configured} />
          </div>

          <p className="mt-6 text-center font-mono text-[10px] tracking-wide text-slate-600">
            Protected by Supabase Auth · sessions refreshed on every request
          </p>
        </div>
      </main>
    </div>
  );
}
