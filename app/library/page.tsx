import Link from "next/link";
import { redirect } from "next/navigation";
import { BookOpen, FileText, Sparkles } from "lucide-react";
import { AppHeader } from "@/components/app-header";
import { GenerateQuizButton } from "@/components/generate-quiz-button";
import { SetupNotice } from "@/components/setup-notice";
import { UploadNotes } from "@/components/upload-notes";
import { isSupabaseConfigured } from "@/lib/env";
import { formatDate } from "@/lib/stats";
import { createClient } from "@/lib/supabase/server";
import type { DocumentRow } from "@/lib/utils";

export const dynamic = "force-dynamic";

export default async function LibraryPage() {
  if (!isSupabaseConfigured()) {
    return (
      <div className="flex min-h-dvh items-center justify-center">
        <SetupNotice />
      </div>
    );
  }

  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) redirect("/login?next=/library");

  const [profileResult, docsResult, quizzesResult] = await Promise.all([
    supabase.from("profiles").select("full_name").eq("id", user.id).maybeSingle(),
    supabase
      .from("documents")
      .select("id, title, file_name, page_count, char_count, created_at")
      .eq("user_id", user.id)
      .order("created_at", { ascending: false }),
    supabase.from("quizzes").select("document_id").eq("user_id", user.id),
  ]);

  const documents = (docsResult.data ?? []) as DocumentRow[];
  const quizCounts = new Map<string, number>();
  for (const row of (quizzesResult.data ?? []) as { document_id: string }[]) {
    quizCounts.set(row.document_id, (quizCounts.get(row.document_id) ?? 0) + 1);
  }

  return (
    <div className="min-h-dvh">
      <AppHeader
        email={user.email ?? ""}
        name={(profileResult.data?.full_name as string | null) ?? null}
      />

      <main className="mx-auto w-full max-w-6xl px-4 py-8 sm:px-6">
        <div className="flex flex-col gap-2">
          <p className="font-mono text-[10px] tracking-[0.2em] text-indigo-300 uppercase">
            Library
          </p>
          <h1 className="text-2xl font-semibold tracking-tight text-slate-50">Your notes</h1>
          <p className="max-w-2xl text-sm text-slate-400">
            Text from each PDF is stored privately against your account. Generate a quiz
            whenever you want to practice a chapter.
          </p>
        </div>

        <div className="mt-6">
          <UploadNotes />
        </div>

        {docsResult.error && (
          <div className="mt-4 rounded-xl border border-rose-500/25 bg-rose-500/10 px-4 py-3 text-xs leading-relaxed text-rose-200">
            Could not load your documents. Confirm that{" "}
            <code className="font-mono">supabase/schema.sql</code> has been run.
          </div>
        )}

        {documents.length === 0 ? (
          <div className="mt-6 rounded-2xl border border-dashed border-slate-800 px-6 py-16 text-center">
            <span className="mx-auto grid size-12 place-items-center rounded-2xl border border-slate-800 bg-slate-900/60 text-slate-500">
              <BookOpen className="size-6" />
            </span>
            <h2 className="mt-4 text-sm font-semibold text-slate-200">No documents yet</h2>
            <p className="mx-auto mt-1 max-w-sm text-xs leading-relaxed text-slate-500">
              Upload a chapter from your syllabus above. Once the text is extracted, a
              “Generate quiz” button appears on its card.
            </p>
          </div>
        ) : (
          <div className="mt-6 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {documents.map((doc) => {
              const quizzesForDoc = quizCounts.get(doc.id) ?? 0;
              return (
                <article
                  key={doc.id}
                  className="glass flex flex-col justify-between rounded-2xl p-5 transition hover:border-slate-700"
                >
                  <div>
                    <div className="flex items-start justify-between gap-3">
                      <span className="grid size-9 shrink-0 place-items-center rounded-xl border border-indigo-500/25 bg-indigo-500/10 text-indigo-300">
                        <FileText className="size-4" />
                      </span>
                      <span className="font-mono text-[10px] text-slate-600">
                        {formatDate(doc.created_at)}
                      </span>
                    </div>

                    <h2 className="mt-3 line-clamp-2 text-sm font-semibold text-slate-100">
                      {doc.title}
                    </h2>
                    <p className="mt-1 truncate font-mono text-[10px] text-slate-500">
                      {doc.file_name}
                    </p>

                    <div className="mt-3 flex flex-wrap gap-1.5 text-[10px] text-slate-400">
                      <span className="rounded-full border border-slate-800 bg-slate-950/50 px-2 py-0.5">
                        {doc.page_count} page{doc.page_count === 1 ? "" : "s"}
                      </span>
                      <span className="rounded-full border border-slate-800 bg-slate-950/50 px-2 py-0.5">
                        {Intl.NumberFormat("en-IN").format(doc.char_count)} chars
                      </span>
                      <span
                        className={`inline-flex items-center gap-1 rounded-full border px-2 py-0.5 ${
                          quizzesForDoc
                            ? "border-indigo-500/25 bg-indigo-500/10 text-indigo-200"
                            : "border-slate-800 bg-slate-950/50 text-slate-400"
                        }`}
                      >
                        <Sparkles className="size-2.5" />
                        {quizzesForDoc} quiz{quizzesForDoc === 1 ? "" : "zes"}
                      </span>
                    </div>
                  </div>

                  <div className="mt-4">
                    <GenerateQuizButton documentId={doc.id} title={doc.title} />
                  </div>
                </article>
              );
            })}
          </div>
        )}

        <p className="mt-8 text-center text-[11px] text-slate-600">
          Need more practice?{" "}
          <Link href="/dashboard" className="text-indigo-300 transition hover:text-indigo-200">
            See weak topics on the dashboard
          </Link>
        </p>
      </main>
    </div>
  );
}
