import Link from "next/link";
import { BookOpen, LayoutDashboard, LogOut } from "lucide-react";
import { logout } from "@/app/actions/auth";
import { Logo } from "@/components/logo";

export function AppHeader({ email, name }: { email: string; name?: string | null }) {
  const initial = (name?.trim()?.[0] || email[0] || "R").toUpperCase();

  return (
    <header className="sticky top-0 z-40 border-b border-slate-800/70 bg-slate-950/75 backdrop-blur-xl">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-3 px-4 sm:px-6">
        <div className="flex items-center gap-6">
          <Logo href="/dashboard" />
          <nav className="hidden items-center gap-1 sm:flex">
            <Link
              href="/dashboard"
              className="inline-flex items-center gap-1.5 rounded-lg px-3 py-2 text-sm text-slate-400 transition hover:bg-slate-800/60 hover:text-slate-100"
            >
              <LayoutDashboard className="size-4" />
              Dashboard
            </Link>
            <Link
              href="/library"
              className="inline-flex items-center gap-1.5 rounded-lg px-3 py-2 text-sm text-slate-400 transition hover:bg-slate-800/60 hover:text-slate-100"
            >
              <BookOpen className="size-4" />
              Library
            </Link>
          </nav>
        </div>

        <div className="flex items-center gap-2.5">
          <div
            className="grid size-9 place-items-center rounded-full border border-indigo-500/25 bg-indigo-500/10 text-sm font-semibold text-indigo-200"
            title={email}
          >
            {initial}
          </div>
          <form action={logout}>
            <button
              type="submit"
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-800 px-2.5 py-2 text-xs font-medium text-slate-400 transition hover:border-slate-700 hover:bg-slate-800/60 hover:text-slate-200 focus-visible:ring-2 focus-visible:ring-indigo-500/60 focus-visible:outline-none"
            >
              <LogOut className="size-3.5" />
              <span className="hidden sm:inline">Log out</span>
            </button>
          </form>
        </div>
      </div>
    </header>
  );
}
