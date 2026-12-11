import "server-only";
import { extractText, getDocumentProxy } from "unpdf";

export type ExtractedPdf = {
  totalPages: number;
  text: string;
};

/**
 * Extracts selectable text from a PDF buffer (server-side, no native deps).
 * Scanned/image-only PDFs return little or no text — the caller rejects those
 * with a clear message instead of generating a quiz from nothing.
 */
export async function extractPdfText(buffer: ArrayBuffer): Promise<ExtractedPdf> {
  const pdf = await getDocumentProxy(new Uint8Array(buffer));
  const { totalPages, text } = await extractText(pdf, { mergePages: true });
  return { totalPages, text: text ?? "" };
}

/** Collapses excessive whitespace while keeping paragraph breaks. */
export function normalizeNotes(raw: string): string {
  return raw
    .replace(/\r\n?/g, "\n")
    .replace(/[ \t]+/g, " ")
    .replace(/\u00a0/g, " ")
    .replace(/\n[ ]+/g, "\n")
    .replace(/\n{3,}/g, "\n\n")
    .trim();
}

/**
 * Keeps prompts inside context limits: short notes pass through untouched,
 * long notes are sampled from evenly spaced windows so questions cover the
 * whole document instead of only page one.
 */
export function sampleNotes(text: string, maxChars = 48_000): string {
  const notes = normalizeNotes(text);
  if (notes.length <= maxChars) return notes;

  const windows = 3;
  const size = Math.floor(maxChars / windows) - 120;
  const parts: string[] = [];

  for (let i = 0; i < windows; i++) {
    const start = Math.floor(((notes.length - size) / (windows - 1)) * i);
    parts.push(`[Excerpt ${i + 1} of ${windows}]\n${notes.slice(start, start + size)}`);
  }

  return parts.join("\n\n");
}
