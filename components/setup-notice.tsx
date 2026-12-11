import { AlertTriangle } from "lucide-react";

/**
 * Shown instead of private pages when Supabase keys are missing.
 * Fails closed — no fake data, just the exact setup steps.
 */
export function SetupNotice() {
  return (
    <div className="mx-auto mt-16 max-w-xl px-4">
      <div className="glass rounded-2xl p-6 sm:p-8">
        <span className="grid size-11 place-items-center rounded-xl border border-amber-500/25 bg-amber-500/10 text-amber-300">
          <AlertTriangle className="size-5" />
        </span>
        <h1 className="mt-4 text-lg font-semibold text-slate-100">
          Supabase is not configured yet
        </h1>
        <p className="mt-2 text-sm leading-relaxed text-slate-400">
          This page needs a real database, so it stays locked until the keys are added.
          Four short steps:
        </p>

        <ol className="mt-5 space-y-3 text-sm text-slate-300">
          <li className="flex gap-3">
            <span className="font-mono text-indigo-300">1</span>
            Create a free project at{" "}
            <span className="font-mono text-xs text-slate-200">supabase.com</span>.
          </li>
          <li className="flex gap-3">
            <span className="font-mono text-indigo-300">2</span>
            Open <span className="font-mono text-xs">SQL Editor</span> and run the whole{" "}
            <span className="font-mono text-xs">supabase/schema.sql</span> file.
          </li>
          <li className="flex gap-3">
            <span className="font-mono text-indigo-300">3</span>
            Copy the project URL + anon key into{" "}
            <span className="font-mono text-xs">.env.local</span>.
          </li>
          <li className="flex gap-3">
            <span className="font-mono text-indigo-300">4</span>
            Restart <span className="font-mono text-xs">npm run dev</span>.
          </li>
        </ol>

        <p className="mt-5 rounded-xl border border-slate-800 bg-slate-950/50 px-3.5 py-3 font-mono text-[11px] leading-relaxed text-slate-500">
          NEXT_PUBLIC_SUPABASE_URL=…
          <br />
          NEXT_PUBLIC_SUPABASE_ANON_KEY=…
        </p>
      </div>
    </div>
  );
}
