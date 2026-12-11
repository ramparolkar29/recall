export const SUPABASE_URL = process.env.NEXT_PUBLIC_SUPABASE_URL ?? "";
export const SUPABASE_ANON_KEY = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ?? "";

export function isSupabaseConfigured(): boolean {
  return (
    SUPABASE_URL.startsWith("https://") &&
    SUPABASE_URL.includes(".supabase.co") &&
    SUPABASE_ANON_KEY.length > 20
  );
}

export function aiProvider(): "gemini" | "openai" {
  return (process.env.AI_PROVIDER ?? "gemini").toLowerCase() === "openai"
    ? "openai"
    : "gemini";
}

export function isAiConfigured(): boolean {
  const key = process.env.AI_API_KEY ?? "";
  return key.length > 10 && !key.startsWith("your-");
}
