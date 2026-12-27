# Credex AI Spend Audit

Free web app that audits a team's AI tool spend (Cursor, Muse, Claude, ChatGPT, Anthropic API, OpenAI API, Gemini, Windsurf/v0) and shows defensible monthly/annual savings per tool. Built for the Credex Web Dev assignment by Kiran Kumar Sahoo.

**Live URL:** (added at deploy time — see submission form)
**Screenshot/recording:** run locally and use "Try sample data", or see the live URL. No screenshot is committed because the UI changed until submission day; this is stated honestly rather than committing a stale image.

## Quick start
```bash
npm ci
npm run dev      # local dev
npm test         # audit-engine tests (Vitest)
npm run lint     # TypeScript check
npm run build    # production build
```

## Features
- Spend form: per-tool plan, monthly spend, seats; team size + use case; persists in localStorage across reloads.
- Hardcoded, explainable audit engine (no AI in the math): idle seats, over-tier downgrade, duplicate coding assistants, duplicate chat tools, API credit/optimisation, annual billing. Savings capped at 70% per tool.
- Results: hero monthly + annual savings, per-tool breakdown with reasons, Credex CTA only if saving > $500/mo, honest "you are spending well" if < $100/mo.
- ~100-word summary: templated generator today (no API key in repo); LLM prompt + fallback documented in PROMPTS.md.
- Lead capture after value is shown. **Honest limitation:** this build stores leads in localStorage only and sends no email. Production design (Supabase + transactional email + abuse protection) is in ARCHITECTURE.md. We do not claim a backend that does not exist.
- Shareable unique URL: audit state encoded in `?a=...`, email/PII never included. Open Graph/Twitter meta in index.html.

## 5 trade-off decisions
1. **Rules over AI for math** — finance numbers must be reproducible and testable; AI only (optionally) writes prose.
2. **TypeScript + Vite + React + Tailwind** — type safety for money logic, fast build, no server needed for the audit itself.
3. **Encoded-URL sharing over database rows** — zero backend, instant share links, PII-free; trade-off: links are long and not revocable.
4. **Conservative savings (caps, 15% annual, 40–50% duplicates)** — credibility over inflated headline numbers.
5. **Local lead storage with honest disclosure over fake backend** — shipping a pretend email flow would be worse than naming the gap and designing the real one.

## Honest status
This assignment was initially misread as an older SoftSell brief; the correct AI Spend Audit was rebuilt on 27 Dec 2026 (see DEVLOG.md / BUILD_LOG.md). Commit history therefore spans 1 day, not 6. Customer conversations were not completed (CUSTOMER_CONVERSATIONS.md). Pricing verified 27 Dec 2026 (PRICING_SOURCES.md).
