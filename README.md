<div align="center">

# Recall

**Turn your study notes into quizzes — and your mistakes into a revision plan.**

Upload a text-based PDF, get a 10-question MCQ quiz with explanations written only from
those notes, and track accuracy per topic so you always know what to revise next.

[![CI](https://github.com/ramparolkar29/recall/actions/workflows/ci.yml/badge.svg)](https://github.com/ramparolkar29/recall/actions/workflows/ci.yml)
[![Live](https://img.shields.io/badge/Live-recall--ten--pi.vercel.app-6366f1?logo=vercel&logoColor=white)](https://recall-ten-pi.vercel.app)
[![Next.js](https://img.shields.io/badge/Next.js-16-000000?logo=next.js&logoColor=white)](https://nextjs.org)
[![Supabase](https://img.shields.io/badge/Supabase-Auth%20%2B%20Postgres-3ECF8E?logo=supabase&logoColor=white)](https://supabase.com)
[![Tailwind CSS](https://img.shields.io/badge/Tailwind%20CSS-v4-38BDF8?logo=tailwindcss&logoColor=white)](https://tailwindcss.com)
[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](./LICENSE)

[Live demo](https://recall-ten-pi.vercel.app) · [Report a bug](https://github.com/ramparolkar29/recall/issues) · [Request a feature](https://github.com/ramparolkar29/recall/issues)

<br />

<img src="./docs/screenshots/landing.png" alt="Recall landing page — light, Stripe-style UI" width="900" />

</div>

---

## What it does

- **Real PDF parsing.** Selectable text is extracted server-side with `unpdf`. Scanned, image-only PDFs are rejected with a clear message instead of producing a broken quiz.
- **AI quizzes grounded in your notes.** Ten multiple-choice questions per quiz, each with a short explanation that points back to the source material. Gemini by default, OpenAI with one env change.
- **Server-side scoring.** Correct answers never reach the browser. Attempts are scored on the server, per question and per topic.
- **Weak-topic dashboard.** Accuracy per topic across every attempt, sorted weakest-first, plus score history — a revision plan that builds itself.
- **Private by default.** Row Level Security on every table. No other account can read your documents, quizzes or scores, even by guessing IDs.
- **No demo mode.** Every quiz comes from a PDF a user uploaded; every score from an attempt they submitted. Missing configuration fails closed with a setup notice, never fake data.

## Screenshots

| Sign in | Dashboard |
| --- | --- |
| <img src="./docs/screenshots/login.png" alt="Login page with white form and gradient panel" width="450" /> | <img src="./docs/screenshots/dashboard.png" alt="Dashboard with stats, weak topics and recent attempts" width="450" /> |

| Practice quiz | Library |
| --- | --- |
| <img src="./docs/screenshots/quiz.png" alt="Quiz player with question navigator" width="450" /> | <img src="./docs/screenshots/library.png" alt="Library with upload dropzone and document cards" width="450" /> |

> The library screenshot is captured from the same verified end-to-end run as the dashboard: one uploaded PDF, one generated quiz, one scored attempt.

## How it works

```mermaid
flowchart LR
    A[PDF upload] --> B[unpdf text extraction]
    B --> C[(documents<br/>RLS: owner only)]
    C --> D[POST /api/generate-quiz<br/>AI key stays server-side]
    D --> E[(quizzes + questions)]
    E --> F[/quiz/id player<br/>answers hidden/]
    F --> G[POST /api/attempts<br/>server-side scoring]
    G --> H[(attempts + attempt_answers)]
    H --> I[Dashboard<br/>weak-topic report]
```

Long documents (over ~48k characters) are sampled from evenly spaced windows so questions cover the whole chapter, not just the first pages.

## Tech stack

| Layer | Choice |
| --- | --- |
| Framework | Next.js 16 (App Router, Turbopack, React 19, TypeScript strict) |
| Styling | Tailwind CSS v4, Lucide icons, light Stripe-style design system |
| Auth & DB | Supabase Auth + Postgres, `@supabase/ssr` cookie sessions, RLS everywhere |
| AI | Provider-agnostic adapter — Gemini (`gemini-3.5-flash-lite`) or OpenAI |
| PDF | `unpdf` server-side text extraction |
| Hosting | Vercel (production), GitHub Actions CI |

## Getting started

### Prerequisites

- Node.js 20.9+ (24 recommended)
- A free [Supabase](https://supabase.com) project
- A free [Gemini API key](https://aistudio.google.com/apikey) (or an OpenAI key)

### 1. Clone and install

```bash
git clone https://github.com/ramparolkar29/recall.git
cd recall
npm install
```

### 2. Create the database

Open **Supabase → SQL Editor → New query**, paste the entire contents of
[`supabase/schema.sql`](./supabase/schema.sql) and run it. The script creates all tables,
indexes, RLS policies and the signup trigger in one pass.

### 3. Configure environment

Copy `.env.local.example` to `.env.local` and fill in:

| Variable | Where to find it |
| --- | --- |
| `NEXT_PUBLIC_SUPABASE_URL` | Supabase → Project Settings → Data API → Project URL |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Supabase → Project Settings → API Keys → publishable key |
| `AI_PROVIDER` | `gemini` (default) or `openai` |
| `AI_API_KEY` | Google AI Studio / OpenAI dashboard — **server-only, never exposed to the browser** |
| `AI_MODEL` | Optional override of the default model |

`.env*` is gitignored; only the empty template is committed.

### 4. Run

```bash
npm run dev
```

Open http://localhost:3000, create an account, upload a real PDF chapter and press
**Generate quiz**.

> Uploads are capped at **4 MB** so the same build works on Vercel's hobby plan
> (~4.5 MB request-body limit). The original PDF is not stored — only the extracted
> text, per user, in Postgres.

## Production auth checklist

The app is built for real, confirmed emails only — unconfirmed accounts cannot log in.

1. **Confirm email: ON.** Supabase → Authentication → Sign In / Providers → Email.
   Signup sends a confirmation link; until it is clicked, login is rejected with a
   friendly "check your inbox" message. The link lands on `/auth/callback`, which
   exchanges the code for a session.
2. **URL Configuration.** Supabase → Authentication → URL Configuration: set
   **Site URL** to your deployed origin and add `https://<your-origin>/auth/callback`
   to **Redirect URLs**.
3. **Branded confirmation email (optional).** Authentication → Emails: edit the
   *Confirm signup* template (subject + HTML with a confirmation button using
   `{{ .ConfirmationURL }}`), and enable custom SMTP under **SMTP Settings** to send
   from your own sender name instead of the Supabase default.

## Security & privacy

- **RLS on every table**, keyed to `auth.uid()`; API routes re-check ownership server-side.
- **Answer secrecy:** quiz payloads contain options only. Correct indices and explanations are returned solely by the scoring endpoint, after submission.
- **Server-side validation:** PDF type/size, empty or scanned PDFs, email/password rules, answer ownership and index ranges.
- **Secrets stay server-side.** The AI key is read only in route handlers; the browser receives publishable Supabase config only.
- **Protected routes:** `proxy.ts` redirects signed-out visitors from `/dashboard`, `/library` and `/quiz/*` to `/login`.
- **Fail closed:** missing Supabase or AI configuration renders a setup notice and disables the action — no simulated success.

## Project structure

```
app/
  api/            documents, generate-quiz, attempts (server-only route handlers)
  actions/        auth server actions (login, signup, logout)
  auth/callback/  confirmation-code exchange
  dashboard/      stats, weak topics, recent attempts
  library/        upload + document cards
  quiz/[id]/      quiz player shell
  login/ signup/  split auth pages with gradient panel
components/       header, auth form, upload, quiz player, notices
lib/              supabase clients, AI adapter, stats, env guards
supabase/         schema.sql (tables, RLS, triggers)
proxy.ts          route protection middleware
docs/screenshots/ verified UI captures used in this README
```

## API surface

| Route | Method | Purpose |
| --- | --- | --- |
| `/api/documents` | POST | Multipart PDF upload → extract text → store per user |
| `/api/generate-quiz` | POST | Build a 10-question quiz from a document via the AI adapter |
| `/api/attempts` | POST | Score an attempt server-side, persist per-answer results |
| `/auth/callback` | GET | Exchange email-confirmation code for a session |

## Deployment

1. Push the repo to GitHub and import it in [Vercel](https://vercel.com).
2. Add the environment variables from `.env.local` in **Project → Settings → Environment Variables**.
3. Deploy, then complete the [production auth checklist](#production-auth-checklist) above.

CI (`.github/workflows/ci.yml`) runs lint, type-check and a production build on every push and pull request.

## License

Released under the [MIT License](./LICENSE).