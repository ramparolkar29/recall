export default function LibraryLoading() {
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
        <div className="skeleton h-3 w-20" />
        <div className="skeleton mt-3 h-7 w-40" />
        <div className="skeleton mt-2 h-4 w-80 max-w-full" />

        <div className="mt-6 rounded-2xl border border-slate-800/70 bg-slate-900/40 p-6">
          <div className="skeleton h-4 w-28" />
          <div className="skeleton mt-4 h-36 w-full rounded-2xl" />
        </div>

        <div className="mt-6 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {[0, 1, 2, 3, 4, 5].map((i) => (
            <div key={i} className="rounded-2xl border border-slate-800/70 bg-slate-900/40 p-5">
              <div className="skeleton size-9 rounded-xl" />
              <div className="skeleton mt-4 h-4 w-3/4" />
              <div className="skeleton mt-2 h-3 w-1/2" />
              <div className="skeleton mt-4 h-8 w-full rounded-lg" />
            </div>
          ))}
        </div>
      </main>
    </div>
  );
}
