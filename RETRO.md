# Retro

## 1. What went well?
Once the correct brief was identified, the rebuild was fast and focused: a pure TypeScript audit engine, tested rules, and a complete form->results->share flow in one day. Conservative, explainable savings (caps, honest "spending well") made the product feel trustworthy rather than salesy. Writing the 14 docs forced clarity on GTM, metrics, and unit economics that a code-only submission would have skipped.

## 2. What went badly?
The biggest failure happened before coding: I built the wrong assignment (SoftSell) and only discovered it at the submission form. That cost the multi-day commit history, customer conversations, and backend time the brief expects. Lesson: read the submission form and file requirements first; they are part of the spec and filter submissions before human review.

## 3. What would I do differently with 6 full days?
Day 1: brief + form + pricing research. Days 2–3: engine + UI with daily commits/devlog. Day 4: Supabase backend, transactional email, abuse protection. Day 5: 3 customer conversations and rule adjustments. Day 6: Lighthouse, polish, Loom, submit early. Same product, but with evidence instead of disclosures.

## 4. Hardest technical decision?
Sharing without a backend. Encoded-URL state is instant and PII-free but long and irrevocable. I chose it for reliability under deadline and documented the Postgres short-ID upgrade path in ARCHITECTURE.md. Similarly, lead capture is local-only with honest labelling rather than a fake email flow.

## 5. What did I learn about the business?
The audit only works if it sometimes says "don't buy". The <$100 "spending well" verdict is what makes the >$500 Credex CTA credible, and qualified conversations — not traffic — are the metric that matters. Waste in AI stacks is mostly boring: idle seats, duplicate assistants, premium-for-everyone. Boring, findable, fixable.
