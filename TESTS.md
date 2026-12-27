# Tests

Runner: Vitest (`npm test`). CI runs lint + tests + build on every push (`.github/workflows/ci.yml`).

| # | Test | Covers |
|---|---|---|
| 1 | flags idle seats beyond team size | seats > teamSize waste math |
| 2 | honest spending-well verdict under $100 | verdict threshold + summary wording |
| 3 | credex verdict over $500 from API credits | 20% API rule, annual = monthly x 12 |
| 4 | duplicate coding assistants consolidated | Cursor+Copilot overlap, cheapest kept |
| 5 | premium tier downgrade for small team | >=$100/seat plan in team <=5 |
| 6 | never saves more than 70% of a tool spend | savings cap |
| 7 | share encode/decode round-trips, no PII | base64url state, invalid input -> null |

Results on 2026-12-27: see BUILD_LOG / CI. All 7 tests pass locally before submission; CI status is reported on the repo's latest commit. UI/manual checks: sample-data preset, localStorage persistence across reload, share link opens pre-filled results, lead email validation.
