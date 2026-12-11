# Recall — turn your notes into quizzes

Upload a text-based PDF of your study notes, get a 10-question MCQ quiz with
explanations written only from those notes, and track accuracy per topic so you
know what to revise next.

Built with Next.js 16 (App Router), Supabase (auth + Postgres with RLS),
Tailwind CSS v4, and a provider-agnostic AI adapter (Gemini by default, OpenAI
optional).

---

## 1. Create the database (2 minutes)

1. Create a free project at [supabase.com](https://supabase.com).
2. Open **SQL Editor → New query**, paste the entire contents of
   [`supabase/schema.sql`](./supabase/schema.sql), and click **Run**.
3. Go to **Project Settings → Data API** and copy:
   - Project URL → `NEXT_PUBLIC_SUPABASE_URL`
   - `anon` public key → `NEXT_PUBLIC_SUPABASE_ANON_KEY`

Optional: for instant signup during a demo, open
**Authentication → Providers → Email** and turn **Confirm email** off.
Otherwise the app shows a "check your inbox" notice and handles the
confirmation link through `/auth/callback`.

## 2. Add the AI key (1 minute)

1. Open [aistudio.google.com/apikey](https://aistudio.google.com/apikey) and
   create a free Gemini API key (or use an OpenAI key).
2. Copy `.env.local.example` to `.env.local` and fill it in:

```env
NEXT_PUBLIC_SUPABASE_URL=https://xxxx.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=eyJ...
AI_PROVIDER=gemini
AI_API_KEY=...
```

`AI_API_KEY` is server-only — it is never sent to the browser. `.env*` is
already in `.gitignore`.

## 3. Run it

```bash
npm install
npm run dev
```

Open http://localhost:3000, create an account, upload a real PDF chapter and
press **Generate quiz**.

> Uploads are capped at **4 MB** so the same build works on Vercel's hobby plan
> (~4.5 MB request-body limit). The original PDF is not stored — only the
> extracted text, per user, in Postgres.

## 4. Deploy

1. Push the repo to GitHub.
2. Import it in [vercel.com](https://vercel.com).
3. Add the four environment variables from `.env.local` in
   **Project → Settings → Environment Variables**.
4. Deploy. `proxy.ts` redirects signed-out visitors from `/dashboard`,
   `/library` and `/quiz/*` to `/login`.

---

## How it works

```
PDF upload ──► unpdf text extraction ──► documents table (RLS: owner only)
                                              │
                          POST /api/generate-quiz (server, AI key stays here)
                                              │
                    quizzes + questions tables ──► /quiz/[id]
                                              │
                     POST /api/attempts (score computed server-side)
                                              │
                    attempts + attempt_answers ──► dashboard weak-topic report
```

- **No fake data.** Every quiz comes from a PDF the user uploaded; every score
  from a submitted attempt. If Supabase or the AI key is missing, the feature
  fails closed with a setup notice instead of pretending to work.
- **Privacy.** RLS on every table; API routes re-check `auth.uid()`; quiz
  questions are served without the correct answers, and scoring happens on the
  server.
- **Validation.** PDF type/size, empty/scanned PDFs, email/password rules,
  answer ownership and index ranges are all checked server-side.
- **Long notes.** Notes over ~48k characters are sampled from evenly spaced
  windows so questions cover the whole document.
