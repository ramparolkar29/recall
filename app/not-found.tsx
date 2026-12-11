import Link from "next/link";
import { ArrowLeft, SearchX } from "lucide-react";
import { Logo } from "@/components/logo";

export default function NotFound() {
  return (
    <div className="relative flex min-h-dvh flex-col items-center justify-center px-4">
      <div className="pointer-events-none absolute inset-0 -z-10">
        <div className="absolute inset-x-0 top-0 h-[420px] bg-[radial-gradient(ellipse_55%_50%_at_50%_-10%,rgba(79,70,229,0.16),transparent_70%)]" />
      </div>

      <Logo />
      <div className="glass mt-8 w-full max-w-md rounded-2xl p-6 text-center sm:p-8">
        <span className="mx-auto grid size-11 place-items-center rounded-xl border border-slate-800 bg-slate-900/60 text-slate-400">
          <SearchX className="size-5" />
        </span>
        <p className="mt-4 font-mono text-[11px] tracking-[0.2em] text-indigo-300 uppercase">
          404
        </p>
        <h1 className="mt-1 text-lg font-semibold text-slate-100">
          This page or quiz does not exist
        </h1>
        <p className="mt-2 text-sm leading-relaxed text-slate-400">
          It may have been deleted, or it belongs to another account. Quizzes are private to
          the user who created them.
        </p>
        <div className="mt-6 flex flex-col justify-center gap-2.5 sm:flex-row">
          <Link
            href="/dashboard"
            className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-indigo-500 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-indigo-400"
          >
            Dashboard
          </Link>
          <Link
            href="/"
            className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-slate-800 px-4 py-2.5 text-sm font-medium text-slate-300 transition hover:bg-slate-800/60 hover:text-white"
          >
            <ArrowLeft className="size-4" />
            Home
          </Link>
        </div>
      </div>
    </div>
  );
}
