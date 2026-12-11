---
description: Hackathon pro standards for this project — UI/UX, backend and security rules
alwaysApply: true
---

# Recall — Project Standards

## 1. UI/UX & Responsiveness
- Next.js App Router + Tailwind CSS + Lucide icons only. No extra UI kits.
- Mobile-first: every screen must look clean at 390px and at 1440px.
- Dark theme only: `bg-slate-950` base, glassmorphism cards (`bg-slate-900/60`, `border-slate-800`, backdrop blur), `indigo-500` primary accents.
- Never ship plain HTML controls: every button/link has hover + focus-visible states.
- Every async flow shows a loading skeleton or spinner, and every outcome shows a toast (sonner) or an inline alert.
- No emoji in product UI. Use icons.

## 2. Real Backend & Error Handling
- Supabase (`@supabase/supabase-js` + `@supabase/ssr`) for auth and Postgres. No hardcoded/dummy data for core features.
- All DB and AI calls go through server-side route handlers or server components, wrapped in try/catch.
- Errors returned to the client are calm, human-readable sentences. Technical details stay in server logs.
- If an integration is not configured (env missing), fail closed: show a setup notice and disable the action. Never fake success.

## 3. Security
- Never hardcode keys/URLs/secrets. Client config only via `NEXT_PUBLIC_*`; AI keys stay server-side (`AI_API_KEY`).
- `.env*` stays in `.gitignore`. Commit only `.env.local.example` with empty values.
- RLS is enabled on every table; users can only read/write their own rows.
- `/dashboard`, `/library`, `/quiz/*` are guarded by `proxy.ts`; unauthenticated users are redirected to `/login`.
- Validate every input server-side (email, password length, PDF type/size, answer indexes, ownership checks).

## 4. Stack
- Next.js 16 (App Router, Turbopack), React 19, TypeScript strict, Tailwind CSS v4.
- Supabase auth (email + password), Postgres with RLS.
- AI quiz generation: provider-agnostic adapter — Gemini (default, free tier) or OpenAI via env.
- Deploy target: Vercel; repo: GitHub. Vercel hobby limits request bodies to ~4.5 MB, so uploads are capped at 4 MB.
