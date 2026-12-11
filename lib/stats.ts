export type TopicStat = {
  topic: string;
  correct: number;
  total: number;
  accuracy: number;
};

type TopicRow = {
  is_correct: boolean;
  questions: { topic: string } | { topic: string }[] | null;
};

function topicOf(row: TopicRow): string {
  const q = row.questions;
  if (!q) return "General";
  if (Array.isArray(q)) return q[0]?.topic || "General";
  return q.topic || "General";
}

/** Groups answer rows by question topic and sorts weakest-first. */
export function aggregateTopics(rows: TopicRow[]): TopicStat[] {
  const map = new Map<string, { correct: number; total: number }>();

  for (const row of rows) {
    const topic = topicOf(row);
    const entry = map.get(topic) ?? { correct: 0, total: 0 };
    entry.total += 1;
    if (row.is_correct) entry.correct += 1;
    map.set(topic, entry);
  }

  return Array.from(map.entries())
    .map(([topic, { correct, total }]) => ({
      topic,
      correct,
      total,
      accuracy: total > 0 ? Math.round((correct / total) * 100) : 0,
    }))
    .sort((a, b) => a.accuracy - b.accuracy || b.total - a.total);
}

export function percentage(score: number, total: number): number {
  if (!total) return 0;
  return Math.round((score / total) * 100);
}

export function formatDate(value: string | Date): string {
  const date = typeof value === "string" ? new Date(value) : value;
  return date.toLocaleDateString("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}

export function scoreLabel(pct: number): { label: string; tone: string } {
  if (pct >= 85) return { label: "Excellent", tone: "text-emerald-400" };
  if (pct >= 70) return { label: "Strong", tone: "text-indigo-300" };
  if (pct >= 50) return { label: "Getting there", tone: "text-amber-400" };
  return { label: "Needs review", tone: "text-rose-400" };
}
