export default function QuizLoading() {
  return (
    <div className="min-h-dvh">
      <div className="sticky top-0 z-40 border-b border-slate-800/70 bg-slate-950/75 backdrop-blur-xl">
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-4 sm:px-6">
          <div className="flex items-center gap-3">
            <div className="skeleton size-9 rounded-xl" />
            <div className="skeleton h-4 w-16" />
          </div>
          <div className="skeleton size-9 rounded-full" />
        </div>
      </div>

      <main className="mx-auto w-full max-w-5xl px-4 py-7 sm:px-6">
        <div className="skeleton h-3 w-28" />
        <div className="skeleton mt-3 h-7 w-2/3" />

        <div className="mt-6 grid gap-5 lg:grid-cols-[1fr_260px]">
          <div className="rounded-2xl border border-slate-800/70 bg-slate-900/40 p-7">
            <div className="flex justify-between">
              <div className="skeleton h-6 w-24 rounded-full" />
              <div className="skeleton h-3 w-12" />
            </div>
            <div className="skeleton mt-4 h-1 w-full" />
            <div className="skeleton mt-7 h-5 w-full" />
            <div className="skeleton mt-2 h-5 w-4/5" />
            <div className="mt-6 space-y-2">
              {[0, 1, 2, 3].map((i) => (
                <div key={i} className="skeleton h-12 w-full rounded-xl" />
              ))}
            </div>
          </div>
          <div className="h-fit rounded-2xl border border-slate-800/70 bg-slate-900/40 p-4">
            <div className="skeleton h-3 w-20" />
            <div className="mt-4 grid grid-cols-5 gap-1.5">
              {Array.from({ length: 10 }).map((_, i) => (
                <div key={i} className="skeleton size-8 rounded-lg" />
              ))}
            </div>
            <div className="skeleton mt-5 h-10 w-full rounded-xl" />
          </div>
        </div>
      </main>
    </div>
  );
}
