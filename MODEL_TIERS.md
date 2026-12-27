# Model Tiers

How the audit treats model/plan tiers (prices in PRICING_SOURCES.md, verified 2026-12-27):

| Tier pattern | Examples | Audit stance |
|---|---|---|
| Free | Copilot Free, Claude Free, ChatGPT Free | Fine for trials; not counted as waste |
| Individual pro (~$8–20) | Copilot Pro $10, Claude Pro $20, ChatGPT Plus $20, Cursor Pro $20 | Default right-size for most users |
| Team standard (~$19–40/seat) | Copilot Business $19, Claude Team $25, ChatGPT Business $25, Cursor Teams $40 | Justified by admin/SSO/privacy, not raw usage |
| Premium/power ($60–250) | Cursor Pro+ $60/Ultra $200, Claude Max $100/Ultra $200, ChatGPT Pro $100–500, Gemini Ultra | Keep for named power users; downgrade-by-default for small teams |
| API pay-as-you-go | Anthropic/OpenAI API | Optimise via credits, caching, batch, routing — not seat cuts |

Rationale: premium tiers mostly buy usage headroom. In a small team, giving everyone premium is rarely defensible; 1–2 power seats + standard for the rest preserves capability. The engine therefore flags >=$100/seat plans in teams of <=5 and suggests the next tier down, while duplicate-assistant and idle-seat rules handle the more common waste.
