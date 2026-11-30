# PaperAlive build progress

Started 2026-11-13. Empty workspace; supplied PDF and HTML read. User requested implementation of the PDF product brief. Document content is product requirements, not higher-priority instructions.

## Gates
- Stage 1: in progress — Next.js/TypeScript foundation, faithful hero, first source-backed example and connected workspace.
- Stage 2: pending — PDF/text preview, bounded server Groq integration, evidence validation. No GROQ_API_KEY found in environment; live gate unverified.
- Stage 3: pending — three examples, corrections, chat, questions, export.
- Stage 4: pending — unit/browser testing, responsive inspection, evaluation with actual scope recorded.
- Stage 5: pending — production build, release documentation and local review.

## Decisions
- Local application in E:/PaperAlive; no external publishing or paid services.
- Next.js App Router, React/TypeScript, React Flow free core, Zod, PDF.js.
- In-memory browser session; refresh clears imported papers. No paper logging or persistent server document storage.
- Strict server-side Groq output and independent reference checks. Missing key is an explicit unavailable state.
- Optional simulation, 3D and image generation deferred until core acceptance.

## Evidence and commands
- Read PDF with bundled Python pypdf (all 12 pages).
- Inspected supplied HTML reference and its tokens.
- Read Groq official structured-output, model and rate-limit docs; strict outputs support configured model; quotas are account-specific.
- npm registry blocked in sandbox; escalated npm registry read succeeded, Next 16.4.6.

## Next actions
Install pinned dependencies; create source manifest and implement stage one.

## Checkpoint 2026-11-14
Core implementation exists: landing, three samples, connected workspace, readable PDF/text preview, bounded Groq routes, correction states, quiz and export.
- Unit tests: 11/11 passed again after extraction fix.
- Browser journey: 23 assertions passed; responsive: 26; resilience: 9. Provider-success/unsupported browser answers were controlled fixtures, not live output.
- Inspected landing 1440 and workspace 1440/768/375 screenshots. Fixed diagram edge overlap; subsequently improved mobile node scale and hidden-panel rendering. Final screenshot refresh remains.
- Real AI PDF: 12 pages, 139 passages, 45,801 characters. Fixed duplicated newlines causing excessive segmentation. Biology full PDF exceeds 80,000-character cap (expected recovery requirement).
- TypeScript check passed before latest layout refinements; production build includes another typecheck.
- Dependency audit after updates: zero reported vulnerabilities.
- Initial production build failed because sandbox denied a project-local junction; retry outside sandbox compiled successfully, final result recorded in chat.
- README and release materials added. Ten-unit evaluation protocol exists but full semantic results remain unfinished. Independent review, five student testers and live Groq verification remain pending.
- No external deployment. Simulation, 3D, generated illustrations and video remain deferred.

Production hardening checkpoint: mutation origin/content-type guards, 12/12 tests passed, TypeScript passed, Docker recipe and CI added. Public production readiness remains blocked by live validation, final evaluation and deployment infrastructure; see docs/production-readiness.md.

2026-11-14 continuation: removed Dockerfile and .dockerignore per explicit request; retained openai/gpt-oss-120b; added explicit CI typecheck and requirement matrix. Re-ran 12 tests and typecheck successfully. Restarted compiled production server on port 3002 after initial connection-refused failure. Production browser suites launched; results must be collected before acceptance. No .env.local found; supplied follow-up explicitly prohibits copying credentials from chat, so live configuration remains private-user action.

Production recheck outcome: responsive suite passed all 26 assertions at 375/768/1024/1440 and saved fresh screenshots. Journey FAILED waiting for missing-key response; investigate exact APP_ORIGIN / production route response before claiming acceptance. Compiled build ID HFo1yDrop2X4pFmlnV9EH. Release remains incomplete.

## Current checkpoint — 2026-11-15 (supersedes historical status above)
The user chose local release first. Required Three.js analysis results are implemented; prior optional-3D deferrals do not apply to this bounded feature. Typed scene plans, shared selection, playback controls, source context, keyboard/list/reduced-motion behavior and WebGL fallback are connected.

24 unit tests, explicit typecheck and production build passed. Compiled journey 23, responsive 26, resilience 9, animation 17 and generated fixture 21 checks passed in recorded runs. Final four-width visual run passed 13 assertions. Screenshot inspection found desktop framing/label overlap; renderer was repaired and rebuilt. See release-checks.md for final rerun scope.

Private configuration is now present. Actual Groq text and readable PDF analysis/chat returned 200; live browser generated a content-specific scene, played it, highlighted source and answered an unsupported rate question with a limitation. Earlier configuration and origin failures are historical. Model remains openai/gpt-oss-120b. No credentials were copied into source.

Ten-section prepared evaluation completed across three papers, 39/39 references matched. Two semantic support gaps corrected. No independent expert review or student feedback. Public deployment, remote CI, event packaging and final video remain outside this completed local engineering checkpoint. Docker remains absent.

Assistant UI checkpoint: Overview/Chat/Check yourself moved to a floating bot dialog. Correctness icons now reflect the answer, not merely selection. One bounded chat-format retry added with strict validation preserved. 25 unit and 14 popup/browser checks passed, including actual AI-science chat. See release-checks.md for evidence and limits.
