# PaperAlive

Explore papers through animated visual explanations and source-linked questions. Local release checkpoint: 2026-11-15.

## Run

Requires Node.js 22.13+ (tested with 24.15).

```powershell
npm ci
npm run dev
```

Open http://127.0.0.1:3000. For production: `npm run build`, then `npm start`. Deploy as a Node.js Next.js application, not a static export. No external deployment has been performed.

For live AI, copy `.env.example` to `.env.local`, set `GROQ_API_KEY` privately and restart. Default model: `openai/gpt-oss-120b`; optional server override `GROQ_MODEL`. Never put a key in client code. Prepared samples work without a key. Actual Groq analysis and chat have passed with synthetic text and PDF input. This verifies integration, not general scientific correctness.

## Implemented

- Reference-inspired prism hero, locally packaged fonts and responsive editorial workspace.
- Three.js animated results with Play/Pause/Restart, deterministic steps, source selection, WebGL fallback and reduced-motion support. Motion represents educational reading focus, not scientific simulation.
- Three prepared lessons; source search, exact quote highlighting, graph and list, keyboard selection, walkthrough, edits preserving originals, review flags, citation copy and Markdown note export.
- Pasted text and server-side readable PDF extraction, preview and passage selection; original uploaded PDF viewer.
- Server-side structured Groq analysis/chat with Zod validation, bounded retrieval/history, timeout, cancellation, duplicate prevention and stale-response isolation.
- Source-grounded practice questions. No invented expert review or accuracy score.

## Sources and licenses

Prepared on 2026-11-13, inspected by the coding assistant; independent scientific review pending. Selected excerpts only. Mathematical typesetting is transcribed to plain text; selected caption text omits rate symbols. The original publication remains authoritative.

1. Crilly et al. (2025), *Ten simple rules for navigating AI in science*. https://doi.org/10.1371/journal.pcbi.1013259 — CC BY; selected Rules 1, 3, 6, 7, 10. Educational workflow, not an architecture benchmark.
2. Okabe and Shudo (2020), *A Mathematical Model of Epidemics—A Tutorial for Students*. https://doi.org/10.3390/math8071174 — CC BY 4.0; Section 2 only. No epidemiological prediction.
3. Jiao et al. (2024), *What can we learn when fitting a simple telegraph model to a complex gene expression model?* https://doi.org/10.1371/journal.pcbi.1012118 — CC BY; selected introduction, caption and abstract.

The typed sample manifest is `src/lib/samples.ts`: metadata, passages, claims, graph relationships, questions, limitations and review status. React Flow core is MIT. Font packages include their licenses. The prism shader derives from the supplied user reference.

## Limits and privacy

10 MB / 40 PDF pages / 80,000 extracted characters / 200 passages. Analysis: selected complete passages up to 18,000 characters. Chat: retrieved text up to 10,000 characters and four prior exchanges. Output capped at 6,500 tokens. Provider timeout 45 seconds. One automatic format-repair retry on invalid structured output; no provider switching. Each attempt has a 45-second deadline. Rate-limit errors show Retry-After.

State lives in browser memory. Refresh clears imports, edits and conversation; samples reopen from their hash URL. Files and document bodies are not persistently stored or deliberately logged. Extraction sends files to this server; analysis and chat send selected text to Groq. No OCR, arbitrary URL ingestion, figure recognition, accounts, analytics or local persistence.

Server limits are process-wide in-memory counters (12 AI calls/minute, 30 ingestion calls/minute). Before public multi-instance hosting, add a shared per-user/IP limiter, infrastructure body/time limits and operational monitoring without document logging. The current deployment target is local review.

## Checks

`npm run typecheck`; `npm test`; `npm run build`.

Tests include real PDF.js extraction on labeled synthetic fixtures, malformed/encrypted/scan-only/oversized inputs, quote ambiguity and whitespace mapping, document isolation, invalid graphs, provider failures and hostile source data. Mocked provider tests are not live validation.

Browser scripts in `tests/browser-*.js` run with Playwright CLI `run-code --filename=...` against port 3000. Completed: journey 23 assertions, responsive 26 assertions across 375/768/1024/1440, resilience 9 assertions. Screenshots in `docs/screenshots`. Additional animation, visual, generated-fixture and real live browser checks are recorded in docs/release-checks.md. Current screenshots are in docs/screenshots/production.

Real-paper extraction: AI PDF yielded 12 pages, 139 passages and 45,801 characters, with ordering warnings. Full biology PDF exceeded the 80,000-character cap and correctly required a shorter input. A synthetic readable two-page PDF passed extraction and browser preview.

## Remaining work

Ten sections across three prepared papers have been reviewed, with 39/39 references matched and two evidence gaps corrected. Actual live text/PDF analysis and chat succeeded, and a live browser journey exercised animation and an unsupported question. Broader live scientific evaluation, independent review, student feedback, event requirements, hosting and video production remain pending. Bounded Three.js explanations are implemented; arbitrary simulations and generated illustrations remain optional. See docs/evaluation.md and docs/release-checks.md.

## Architecture

`src/lib/model.ts`: bounded typed records. `ingest.ts`: extraction and identity. `evidence.ts`: normalized matching with original offsets and retrieval. `server.ts`: provider/security boundaries. `src/app/api`: ingestion, analysis, chat, status. React components render text and structured graph data, never model-generated HTML or executable code.

## Current local review

Open http://127.0.0.1:3005 while the review server is running. Restart with the commands in docs/production-readiness.md. Docker is excluded. Three.js is MIT licensed. The scene plan accepts validated records; code owns geometry, timing and rendering.


Overview, Chat and Check yourself are available from the bottom-right Paper assistant button. Quiz answers show green ticks or red crosses with explanatory feedback.

