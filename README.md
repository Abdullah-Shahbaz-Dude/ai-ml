# Theory of Intelligence

Next.js app for [theoryofintelligence.com](https://www.theoryofintelligence.com).

## Local development

```bash
cp .env.example .env.local
npm install
npm run dev
```

Fill `.env.local` with real values. Never commit secrets.

## Production setup (Supabase, auth, payments)

### 1. Create a Supabase project

1. Create a project at [https://supabase.com](https://supabase.com).
2. Copy the project URL, anon/publishable key, and service role key into Vercel and `.env.local`.
3. In **Authentication → URL configuration**, set:
   - Site URL: `https://www.theoryofintelligence.com`
   - Redirect URLs: `https://www.theoryofintelligence.com/auth/callback`, `http://localhost:3000/auth/callback`
4. Enable Email auth. Optionally enable Google and GitHub providers and paste their client IDs/secrets in the Supabase dashboard (not in this repo).
5. Open the SQL editor and run `supabase/migrations/20261222100000_init_auth_billing_comments.sql`.
6. Then run `supabase/migrations/20261222120000_parent_weekly_progress_reports.sql`.
7. Then run `supabase/migrations/20261222130000_focus_rooms_streaks.sql` for Study With Me focus rooms, daily streaks, and the weekly leaderboard.

The first migration creates `profiles`, `subscriptions`, `entitlements`, `payment_events`, `checkout_sessions`, `comments`, and `ai_usage_counters`, plus RLS policies and the `consume_ai_quota` function. The parent-report migration adds parent share tokens and weekly progress snapshots. Students manage only their own token. Parents open `/parent-report/[token]` and receive a public summary only. The focus-rooms migration adds `focus_preferences`, `focus_sessions`, `focus_daily_stats`, and `focus_weekly_leaderboard`. Until that focus-rooms migration is applied, `/focus-rooms` still works with local device state.

### 2. Gemini

Set `GEMINI_API_KEY` as a server-only Vercel env var. Do not set `NEXT_PUBLIC_GEMINI_API_KEY`. Model selection is locked on the server (`GEMINI_MODEL`, default `gemini-3.5-flash-lite`). Allowed values are `gemini-3.5-flash-lite`, `gemini-3.8-flash`, and `gemini-3.1-flash-lite`.

The AI Tutor Photo Doubt Solver sends a compressed JPEG, PNG, or WebP image to `/api/chat` as base64 `inlineData`. Choose Punjab Board (BISE), Federal Board (FBISE), or General, then Solve Question or Grade My Attempt. Text-only chat requests stay unchanged.

The handwritten answer-sheet grader lives at `/paper-grader`. It posts the same compressed photo payload to `/api/paper-grader`, which reuses the Gemini vision models and returns a structured BISE/FBISE presentation grade. Sample demos work without a photo; live grading falls back to the presentation rubric if `GEMINI_API_KEY` is missing.

### 3. Paddle (international cards)

Stripe and PayPal are not used.

1. Create a Paddle Billing catalog price for AI Tutor Pro monthly and set `PADDLE_PRICE_ID_PRO_MONTHLY`.
2. Create an API key and set `PADDLE_API_KEY`.
3. Add a webhook destination: `https://www.theoryofintelligence.com/api/webhooks/paddle`.
4. Subscribe to `subscription.created`, `subscription.updated`, `subscription.activated`, `subscription.canceled`, `subscription.past_due`, and `transaction.completed`.
5. Copy the destination secret into `PADDLE_WEBHOOK_SECRET`.
6. Set `PADDLE_ENVIRONMENT=sandbox` until you go live, then `production`.

### 4. Safepay (Pakistan)

1. Create sandbox keys and set `SAFEPAY_API_KEY` (public merchant key) and `SAFEPAY_SECRET_KEY`.
2. Add a webhook endpoint: `https://www.theoryofintelligence.com/api/webhooks/safepay`.
3. Copy the endpoint shared secret into `SAFEPAY_WEBHOOK_SECRET`.
4. Set `SAFEPAY_ENVIRONMENT=sandbox` until live, then `production`.
5. Amount is `SAFEPAY_PRO_MONTHLY_AMOUNT_PAISA` (PKR 1,499.00 = `149900`).
6. Safepay checkout is a one-time monthly payment. A successful webhook grants 31 days of Pro access. Customers renew from `/pricing`.

JazzCash, Easypaisa, and local cards are presented on Safepay hosted checkout after those methods are enabled on the Safepay merchant account.

### 5. Required Vercel environment variables

See `.env.example` for the full list and comments.

## Scripts

```bash
npx tsc --noEmit
npm run lint
npm run build
```
