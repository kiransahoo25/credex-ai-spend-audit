# Prompts

## Summary generation (production design)
No LLM API key is committed and no live LLM call is made in this build. The shipped summary is a templated generator in `src/audit.ts` (the graceful fallback). Production would call a small model server-side with:

```
You write a ~100-word summary of an AI spend audit. Use ONLY these numbers:
totalCurrent={totalCurrent}, monthlySaving={monthlySaving}, annualSaving={annualSaving},
verdict={verdict}, topAction={topAction}, teamSize={teamSize}, useCase={useCase}.
Rules: never invent savings or tools. If verdict is spending-well, say so plainly.
If monthlySaving > 500, mention discounted credits via Credex once. Plain English, no hype.
```

**Fallback:** any API error/timeout/missing key -> templated summary (current behaviour). Audit math is never LLM-generated.

## AI assistance in building this
AI tools were used to research pricing, draft code/docs, and generate the audit rules implementation under my direction, in a same-day rebuild on 2026-12-27. Failures encountered: (1) the original brief was misread (SoftSell) — caught only at the submission form; lesson recorded in DEVLOG/RETRO. (2) Pricing pages change plan names frequently (e.g. ChatGPT Team -> Business), so prices were cross-checked and dated rather than trusted from memory. All numbers in the engine are hardcoded and unit-tested so I can explain every rule.
