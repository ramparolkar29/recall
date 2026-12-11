"use client";

import { useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { FileUp, FileText, Loader2, X } from "lucide-react";

const MAX_BYTES = 4 * 1024 * 1024;

function formatSize(bytes: number) {
  if (bytes < 1024 * 1024) return `${Math.max(1, Math.round(bytes / 1024))} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

export function UploadNotes() {
  const router = useRouter();
  const inputRef = useRef<HTMLInputElement>(null);
  const [file, setFile] = useState<File | null>(null);
  const [dragging, setDragging] = useState(false);
  const [uploading, setUploading] = useState(false);

  function pickFile(candidate: File | null | undefined) {
    if (!candidate) return;
    const isPdf =
      candidate.type === "application/pdf" || candidate.name.toLowerCase().endsWith(".pdf");
    if (!isPdf) {
      toast.error("Only PDF files are supported.");
      return;
    }
    if (candidate.size > MAX_BYTES) {
      toast.error("PDF is larger than 4 MB. Split the chapter or compress it first.");
      return;
    }
    if (candidate.size === 0) {
      toast.error("That file is empty.");
      return;
    }
    setFile(candidate);
  }

  async function upload() {
    if (!file || uploading) return;
    setUploading(true);
    try {
      const formData = new FormData();
      formData.append("file", file);

      const response = await fetch("/api/documents", { method: "POST", body: formData });
      const data = (await response.json().catch(() => ({}))) as {
        error?: string;
        document?: { title: string };
      };

      if (!response.ok) {
        throw new Error(data.error || "Upload failed. Please try again.");
      }

      toast.success(`“${data.document?.title ?? file.name}” added to your library.`);
      setFile(null);
      if (inputRef.current) inputRef.current.value = "";
      router.refresh();
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Upload failed. Please try again.");
    } finally {
      setUploading(false);
    }
  }

  return (
    <section className="glass rounded-2xl p-5 sm:p-6">
      <div className="flex flex-col gap-1 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="text-sm font-semibold text-slate-100">Upload notes</h2>
          <p className="mt-0.5 text-xs text-slate-500">
            Use a real chapter from your syllabus — text-based PDF, max 4 MB.
          </p>
        </div>
        <span className="font-mono text-[10px] tracking-wider text-slate-600 uppercase">
          PDF → extracted text → quiz
        </span>
      </div>

      <div
        onDragOver={(event) => {
          event.preventDefault();
          setDragging(true);
        }}
        onDragLeave={() => setDragging(false)}
        onDrop={(event) => {
          event.preventDefault();
          setDragging(false);
          pickFile(event.dataTransfer.files?.[0]);
        }}
        onClick={() => inputRef.current?.click()}
        role="button"
        tabIndex={0}
        onKeyDown={(event) => {
          if (event.key === "Enter" || event.key === " ") inputRef.current?.click();
        }}
        className={`mt-4 flex cursor-pointer flex-col items-center justify-center rounded-2xl border border-dashed px-4 py-9 text-center transition focus-visible:ring-2 focus-visible:ring-indigo-500/60 focus-visible:outline-none ${
          dragging
            ? "border-indigo-400/70 bg-indigo-500/10"
            : "border-slate-700 bg-slate-950/40 hover:border-slate-600 hover:bg-slate-900/50"
        }`}
      >
        <span className="grid size-11 place-items-center rounded-xl border border-indigo-500/25 bg-indigo-500/10 text-indigo-300">
          <FileUp className="size-5" />
        </span>
        <p className="mt-3 text-sm font-medium text-slate-200">
          Drop a PDF here, or click to browse
        </p>
        <p className="mt-1 text-xs text-slate-500">
          The original file is not stored — only the extracted text, in your private account.
        </p>
        <input
          ref={inputRef}
          type="file"
          accept="application/pdf,.pdf"
          className="hidden"
          onChange={(event) => pickFile(event.target.files?.[0])}
        />
      </div>

      {file && (
        <div className="mt-3 flex flex-col gap-3 rounded-xl border border-slate-800 bg-slate-950/60 p-3 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex min-w-0 items-center gap-2.5">
            <FileText className="size-4 shrink-0 text-indigo-300" />
            <div className="min-w-0">
              <p className="truncate text-xs font-medium text-slate-200">{file.name}</p>
              <p className="text-[11px] text-slate-500">{formatSize(file.size)}</p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => {
                setFile(null);
                if (inputRef.current) inputRef.current.value = "";
              }}
              disabled={uploading}
              className="rounded-lg p-1.5 text-slate-500 transition hover:bg-slate-800/70 hover:text-slate-300 disabled:opacity-50"
              aria-label="Remove selected file"
            >
              <X className="size-4" />
            </button>
            <button
              type="button"
              onClick={upload}
              disabled={uploading}
              className="inline-flex items-center gap-1.5 rounded-lg bg-indigo-500 px-3.5 py-2 text-xs font-semibold text-white transition hover:bg-indigo-400 focus-visible:ring-2 focus-visible:ring-indigo-400 focus-visible:outline-none disabled:cursor-not-allowed disabled:opacity-60"
            >
              {uploading ? (
                <>
                  <Loader2 className="size-3.5 animate-spin" />
                  Extracting text…
                </>
              ) : (
                "Extract notes"
              )}
            </button>
          </div>
        </div>
      )}
    </section>
  );
}
