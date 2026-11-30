# Release checks — 2026-11-15

## Build and integration evidence
- npm test: 24/24 passed. Explicit npm run typecheck passed. Final npm run build passed after scene framing/label repairs.
- npm run smoke with SMOKE_BASE_URL=http://127.0.0.1:3005: landing/assets/status, text/PDF ingestion, origin/media/body/JSON guards passed. Missing-key branch skipped on this configured server; it passed on the earlier unconfigured server. See release-http-results.json.
- scripts/live-release.mjs: actual Groq analysis and chat HTTP 200 for both synthetic pasted text and readable two-page PDF. Full nonsecret responses saved in live-release-results.json. This is live integration evidence, not a scientific benchmark.

## Compiled browser runs
| Script | Passed assertions | Scope |
|---|---:|---|
| browser-journey.js | 23 | Sample, evidence, edits, quiz, list, export, PDF/text preview; earlier compiled run on 3004 |
| browser-responsive.js | 26 | Static graph/list, keyboard and 375/768/1024/1440 layouts; earlier compiled run |
| browser-resilience.js | 9 | Controlled provider responses, cancellation and stale response isolation |
| browser-animation.js | 17 | Actual Three.js playback/pause/restart, keyboard, raycasting, source/context, context loss and WebGL unavailable; rerun after final framing fix |
| browser-generated-fixture.js | 21 | Real ingestion, controlled content-specific analysis/chat, supported citations and outline-only second document |
| browser-final-visuals.js | 13 | Four widths, selected concepts, quiz and short viewport composer |
| browser-live.js | 8 | Actual generated scene/playback/source, four viewport layouts and unsupported-question chat; no mocks |

Browser scripts use Playwright CLI run-code --filename=... . Older scripts default to port 3000; temporary production copies substitute the tested port. Missing-key scenarios in the final animation and screenshot reruns deliberately use a 503 fixture because private configuration now works. Earlier console 503 errors are expected negative tests. Fixture success is never reported as provider success. Final real live script explicitly removes chat mocks.

## Visual inspection
Opened the generated image files, not just screenshot paths. Inspected warm workspace at all four widths, mobile hero, desktop import, source highlights, selected step, chat composer and error recovery. Initial desktop framing clipped the return relationship and a long generated relationship label overlapped a concept. Corrected camera room and constrained labels to their connector gap; full text remains under Connections and their evidence. Mobile intentionally centers the chosen concept, with neighboring concepts partly clipped; all concepts remain accessible through steps/list. The short 375x500 viewport is a keyboard-space approximation, not real-device testing.

Images: docs/screenshots/production/final-{hero,import,animated,evidence,chat,error,quiz}-{375,768,1024,1440}.png. Final error images explicitly contain a controlled error message. live-synthetic-visual-* and live-synthetic-chat-1440.png show actual Groq output on synthetic teaching input. These are not generated scientific-paper evaluations.

## Content and remaining limits
Ten identified sections from three prepared papers: 39 matched references, two corrected semantic support gaps. Coding-assistant source comparison only; see evaluation.md. No expert or student review, learning gains, hosted run, remote CI run or completed video is claimed. The live synthetic answer acknowledged missing numerical rates; broader real-paper answer quality and hostile-input live evaluation remain further review work.

Final follow-up: the repaired build passed 17 animation checks and 8 actual live browser checks. Opened live-generated screenshots at 375, 768, 1024 and 1440; no concept-title overlap or page overflow observed. Long connector labels intentionally abbreviate; full relationship text is preserved in the evidence panel. Source scan found no Groq-key literals in deliverable code, tests or documentation. Dockerfile and .dockerignore are absent.

Final screenshot refresh after the last renderer edit passed all 13 assertions. The refreshed desktop prepared scene and short mobile composer were opened and inspected; return relationship framing is visible. Local review server remains available on port 3005.

## Assistant popup update — 2026-11-15
Moved Overview, Chat and Check yourself from the workspace column into a bottom-right bot dialog. Native modal keyboard focus, Escape/close focus return, persistent session answers/chat and citation-to-source dismissal verified. Ask about this opens contextual chat. Quiz choices now show a green tick for correct and red cross for incorrect, plus explicit text feedback.

Chat keeps strict validation. Provider-compatible schema excludes length constraints, so system instructions now spell out local count/length bounds. A validation failure triggers at most one fresh format repair, counted against provider limits; invalid content is never displayed. Each provider attempt retains its 45-second deadline (up to two attempts). No original failing response was retained, so the exact cause of the reported one-off failure is not established. A real cited answer for the user's AI-science concept succeeded after this change.

Validation: 25 unit tests, typecheck and production build passed; tests/browser-assistant.js passed 14 checks including real Groq, quiz states, mobile fit, source navigation, Escape and focus return. Inspected assistant-mobile.png and assistant-chat-desktop.png. Older inline-learning browser scripts describe the previous layout and require popup-aware selectors; their historical results are not new-layout coverage.
