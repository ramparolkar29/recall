export default function DashboardLoading() {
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

      <main className="mx-auto w-full max-w-6xl px-4 py-8 sm:px-6">
        <div className="skeleton h-3 w-24" />
        <div className="skeleton mt-3 h-7 w-44" />
        <div className="skeleton mt-2 h-4 w-72 max-w-full" />

        <div className="mt-6 grid grid-cols-1 gap-3 sm:grid-cols-3">
          {[0, 1, 2].map((i) => (
            <div key={i} className="rounded-2xl border border-slate-800/70 bg-slate-900/40 p-5">
              <div className="skeleton h-2.5 w-20" />
              <div className="skeleton mt-4 h-8 w-16" />
              <div className="skeleton mt-2 h-2.5 w-28" />
            </div>
          ))}
        </div>

        <div className="mt-6 grid gap-4 lg:grid-cols-[1.1fr_0.9fr]">
          <div className="rounded-2xl border border-slate-800/70 bg-slate-900/40 p-6">
            <div className="skeleton h-4 w-32" />
            <div className="mt-6 space-y-5">
              {[0, 1, 2, 3].map((i) => (
                <div key={i}>
                  <div className="skeleton h-3 w-full" />
                  <div className="skeleton mt-2 h-1.5 w-full" />
                </div>
              ))}
            </div>
          </div>
          <div className="rounded-2xl border border-slate-800/70 bg-slate-900/40 p-6">
            <div className="skeleton h-4 w-32" />
            <div className="mt-5 space-y-4">
              {[0, 1, 2].map((i) => (
                <div key={i} className="skeleton h-10 w-full" />
              ))}
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
