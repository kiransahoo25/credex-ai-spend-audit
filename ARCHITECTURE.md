# Architecture

```mermaid
flowchart LR
  U[User] --> F[Spend form React]
  F -->|localStorage persist| LS[(Browser storage)]
  F --> E[Audit engine src/audit.ts<br/>hardcoded rules]
  E --> R[Results + summary]
  R --> S[Share URL ?a=encoded state, no PII]
  R --> L[Lead capture email]
  L -.production.-> API[Serverless API] --> DB[(Supabase Postgres)] --> EM[Transactional email Resend/SES]
```

## Data flow
Form state -> `audit(input)` pure function -> recommendations + verdict + templated summary -> render. Share encodes only teamSize/useCase/tools (base64url). Lead email is never encoded.

## Stack justification
React+Vite+TypeScript: typed money logic, instant static deploy (Vercel), tests with Vitest. Tailwind for speed and consistent spacing. No state library — one form, `useState` is enough.

## Scaling to 10k audits/day
The audit is client-side and stateless, so CDN static hosting scales trivially (10k/day is ~0.12 req/s average). Bottlenecks only appear with backend leads: put lead POST behind a serverless function, Supabase with connection pooling, rate-limit by IP + email, honeypot + Turnstile, queue email sends. Pricing data moves to a versioned JSON updated weekly. Share links could move to short IDs in Postgres if revocation/analytics are needed.

## Abuse protection (production design)
Rate limit, CAPTCHA/Turnstile, disposable-email check, double opt-in, no PII in URLs/logs, secrets only in server env.
