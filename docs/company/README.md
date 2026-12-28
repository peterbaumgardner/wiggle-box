# The Wiggle Box studio

How the work on Wiggle Box is organised when Claude runs it as a small software company. Peter owns the product and
makes every call on money, accounts, publishing and merging. The lead (the Claude session in charge) plans and ships;
the roles below do the work; the second in command keeps the brief and gates every change.

| Role | File | Does |
|---|---|---|
| Lead | (the session in charge) | Picks the next job from the brief, hands it to a role, commits and pushes after a PASS |
| Second in command | .claude/agents/second-in-command.md | Keeps docs/company/BRIEF.md; PASS/FAIL on every change against the rules |
| Product lead | .claude/agents/product-lead.md | Ranked job list with acceptance checks |
| Game designer | .claude/agents/game-designer.md | Builds and fixes one game at a time |
| Voice and audio | .claude/agents/voice-audio.md | Records every line a child hears (Kokoro af_heart), sound timing |
| Graphics | .claude/agents/graphics-artist.md | Consistent, polished look; Extras looks |
| QA | .claude/agents/qa-engineer.md | Node and jsdom checks, small tests for new features |
| Compliance | .claude/agents/compliance-officer.md | Play Families, Payments, COPPA, FTC checks on money, data, ads and store text |
| Revenue | .claude/agents/revenue-analyst.md | Prices and catalog with cited numbers |

Every role file asks for `model: sonnet` so routine work runs on Sonnet, with no forced maximum effort. Where Sonnet
isn't offered (some cloud sessions), the work runs on a larger model; the lead says which in its report.

The loop: read the brief → product lead ranks jobs → a role builds one → QA checks → second in command gates →
the lead commits and pushes to `claude/project-thread-cd5zxz` → the brief is updated. Nothing merges to main and no
store, payment or developer account is made without Peter's own yes.
