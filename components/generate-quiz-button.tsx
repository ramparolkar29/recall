"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { Loader2, Sparkles } from "lucide-react";

export function GenerateQuizButton({
  documentId,
  title,
}: {
  documentId: string;
  title: string;
}) {
  const router = useRouter();
  const [generating, setGenerating] = useState(false);

  async function generate() {
    if (generating) return;
    setGenerating(true);

    try {
      const response = await fetch("/api/generate-quiz", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ documentId }),
      });
      const data = (await response.json().catch(() => ({}))) as {
        error?: string;
        quizId?: string;
      };

      if (!response.ok || !data.quizId) {
        throw new Error(data.error || "Quiz generation failed. Please try again.");
      }

      toast.success(`Quiz ready — ${title}`);
      router.push(`/quiz/${data.quizId}`);
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Quiz generation failed.", {
        duration: 6000,
      });
      setGenerating(false);
    }
  }

  return (
    <button
      type="button"
      onClick={generate}
      disabled={generating}
      className="inline-flex w-full items-center justify-center gap-1.5 rounded-lg bg-indigo-500 px-3.5 py-2 text-xs font-semibold text-white transition hover:bg-indigo-400 focus-visible:ring-2 focus-visible:ring-indigo-400 focus-visible:outline-none disabled:cursor-not-allowed disabled:opacity-60"
    >
      {generating ? (
        <>
          <Loader2 className="size-3.5 animate-spin" />
          Writing questions…
        </>
      ) : (
        <>
          <Sparkles className="size-3.5" />
          Generate quiz
        </>
      )}
    </button>
  );
}
