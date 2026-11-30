# Server audit — 2026-11-14

## Changes and evidence

- All mutation routes use a common guard. Origin failures return 403; unsupported media types return 415. Only ingestion accepts multipart, with a required boundary. Prefixes such as `application/jsonx` are rejected.
- `APP_ORIGIN` must be an exact HTTP(S) origin without path or trailing slash. An explicit value is authoritative. Without it, local `localhost`, `127.0.0.1` and IPv6 loopback aliases are accepted only with matching scheme and port. Public production routes require `APP_ORIGIN`. Forwarded headers are not trusted for this comparison. This is a browser cross-site control, not authentication or direct-request abuse protection.
- Actual streamed request bytes are counted with a 15-second read deadline, cancellation, early declared-size rejection and length-mismatch handling. Content-Length is not trusted as proof of actual size. JSON uses fatal UTF-8 decoding and safe parse errors.
- Groq remains server-side with `openai/gpt-oss-120b`, a 45-second deadline, no tools, no automatic retry/provider switch, 6,500 completion tokens, at most two calls in flight per process and a 12-call/minute process budget. Rate-limit feedback respects a bounded Retry-After value. Response envelopes are limited to 150,000 bytes and independently parsed/validated; non-JSON, refusal, authorization, truncation and oversized-output failures are safe and distinct.
- PDF extraction has at most two active extractions per process, as well as existing byte/page/character limits. A CPU-level hard kill or an isolated worker time budget is not implemented; the hosting process still needs memory/CPU/request limits before public exposure.
- Unknown exceptions no longer return raw internal messages. Known ingestion validation failures become useful 400/413/415/422 responses. Unexpected exceptions produce a generic 500.

Commands actually run: `npm test` (24/24 passing, including scene tests being developed concurrently); `npm run typecheck` (passed). New boundary tests cover media/origin/status codes, structural JSON schemas, chunked/misleading lengths, read timeout/cancel, safe errors, concurrency and provider envelope failures. Mocked provider tests are software-boundary checks, not evidence of successful live generation.

## Schema compatibility inspection

Inspected the actual JSON Schemas produced from `AnalysisSchema` and `ChatSchema`. They contain fully required closed object records. Zod also emits draft metadata, `const`, and value/array bounds. The provider schema adapter sends only the documented structural subset (`type`, `properties`, `required`, `additionalProperties`, `items`, `enum`, `anyOf`, `description`), maps `const` to single-value `enum`, and preserves strict server-side Zod bounds/refinements after generation. The adapter has a regression test for both actual schemas. It does not claim provider acceptance without a real call.

Official references inspected:
- [Groq structured outputs](https://console.groq.com/docs/structured-outputs): configured model supports strict mode; every object field required and `additionalProperties:false`; formatting is not semantic correctness.
- [Model documentation](https://console.groq.com/docs/model/openai/gpt-oss-120b).
- [Groq rate-limit documentation](https://console.groq.com/docs/rate-limits): actual account quota is not inferred from published allowances.

## Network and credential diagnosis

Only `.env.example` exists and `GROQ_API_KEY` is absent from the tool environment. No credential was copied from chat or sent.

Credential-free diagnostic using Node DNS lookup and GET `/openai/v1/models`:
- Sandbox: DNS `ENOTFOUND`; fetch failed before TLS/provider HTTP.
- Approved unsandboxed check: DNS resolved, TLS connected, HTTP **401** from Groq (expected because no key was sent).

Thus the earlier generic `fetch failed` does not establish invalid credentials or unavailable model access. Live model connectivity, schema acceptance, analysis and chat remain blocked by missing private runtime configuration. Configure privately and restart the exact production process in a network-enabled host, then run the UI live tests; do not substitute the public 401 diagnostic for that gate.

Historical production-browser logs show 400 responses on `/api/chat` and `/api/ingest`; exact bodies were not preserved. The previous process is no longer listening on port 3002, so a direct attempt returned ECONNREFUSED. The hardened origin/media handling and tests repair identified weaknesses, but the parent task must rebuild/restart and reproduce the complete journey before calling the former timeout resolved.

## Deployment limits

Counters and concurrency slots are memory-only and cover one running process; no shared limiter or authentication is claimed. Public deployment requires a known host, exact `APP_ORIGIN`, HTTPS, reverse-proxy body/time/CPU/memory controls, an account budget and per-client/shared request limits if multiple instances are used. No hosting service, account setting, capacity purchase or deployment was created.
