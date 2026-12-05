# ProofRelay

Evidence before action. A scoped procurement decision firewall for autonomous agents, built during the Zyrelyx Global AI Hackathon, December 2026.

**Live demo:** https://proofrelay-zyrelyx.rossini193888.workers.dev

An autonomous agent that wants to buy software submits its evidence (quotes, contract excerpts). ProofRelay checks the evidence against four deterministic policy controls and returns a verifiable decision packet: BLOCK, HOLD, or READY_FOR_HUMAN_REVIEW — never an approval. Two AI reviewer roles read the same evidence in parallel and may only cite exact lines; every citation is verified against the source text before it is shown. Each packet carries a SHA-256 receipt that anyone can recompute.

## Run

Node 22+: `node test.mjs` (21 unit checks, including scope counterexamples). Deploy: use an authorized Cloudflare Workers Free account only; confirm no paid overages. Create the D1 database, replace `database_id` in `wrangler.toml`, apply `schema.sql`, and deploy with Wrangler. `/health` reports binding presence, not actual AI availability. `/api/audit` supports `mode=live` or `mode=rules`.

Use synthetic/public evidence only. All evidence is user-supplied and unverified externally. The app stores no evidence documents, only daily budget counters (40 live audits per UTC day, reserved atomically in D1). Workers AI processes supplied text in live mode; the web UI keeps Live AI **off by default** and discloses this before it is enabled. No purchase is executed. Free-model unavailability is explicitly displayed (LIVE_AI_PARTIAL / LIVE_AI_UNAVAILABLE), never hidden.

## Architecture

Input normalization → deterministic policy gate + two separate parallel AI reviewer roles → exact reference verification → packet with policy result, evidence, reviewer trace and SHA-256.

- **Policy gate (deterministic, decides):** four explicit controls — annual price ≤ budget, data retention ≤ limit, DPA signed, auto-renewal disabled — plus a scope declaration: the requester must state the purchase scope and declare that all evidence refers to the same vendor, product and contract/version. Undeclared scope holds the decision; the declaration is bound into the receipt. Scope consistency rests on the requester's declaration and is not independently authenticated. Lines the parser does not recognize fail closed to HOLD.
- **AI reviewer roles (advisory, never decide):** an extractor and a challenger, two separate prompts over the **same base model** (Cloudflare Workers AI, `@cf/meta/llama-4-scout-17b-16e-instruct`), called in parallel with a shared 20-second timeout. They return structured citations only; a citation is displayed only if its quote matches the evidence line exactly. Model notes are advisory. Prompt-injection lines inside evidence are treated as untrusted data and hold the decision.
- **Receipt:** SHA-256 over the canonical packet JSON. The hash checks packet integrity, not source authenticity or server identity.

No general contract parser or legal certification is claimed.

## Tests

Run `node test.mjs`; report actual deployment, live calls and browser tests separately. No fabricated measurements. Deployed-build verification (live dual-role runs across the four synthetic cases, receipt recomputation, tamper detection, D1 budget atomicity, browser checks) is recorded in the project submission.

## Provenance

New core code generated with ChatGPT during the competition window (Dec 1–7, 2026); Muse assisted with verification, deployment and hardening under human direction. Model disclosure: the design targeted `@cf/meta/llama-3.1-8b-instruct`, which the provider retired on 2026-05-30 (the Workers AI binding fails with error 5028); the deployed reviewer model is `@cf/meta/llama-4-scout-17b-16e-instruct`. Services: Cloudflare Workers, Workers AI, D1. Synthetic fixtures only. No prior product source reused. MIT license.
