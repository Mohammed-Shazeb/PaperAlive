# Local release readiness — 2026-11-15

The compiled application is ready for local review. Docker remains removed. Public deployment and hackathon submission have not been performed; the user chose local release first.

Actual Groq analysis and chat returned HTTP 200 for readable synthetic PDF and pasted text using private configuration and openai/gpt-oss-120b. See live-release-results.json. These inputs verify integration, not scientific accuracy across arbitrary papers. Earlier missing-key reports are historical.

Prepared samples, Three.js playback/picking, evidence navigation, edits, quizzes, exports, fallback and isolation have browser coverage. Ten sections from three prepared papers were reviewed: 39/39 references matched and two semantic evidence gaps were corrected. This is a coding-assistant review, not independent expert validation. See release-checks.md and evaluation.md.

## Reproduce locally
```powershell
npm ci
npm test
npm run typecheck
npm run build
$env:APP_ORIGIN='http://127.0.0.1:3005'
npm start -- --port 3005
```
Private .env.local supplies GROQ_API_KEY. Never include it in screenshots, exports or commits. Prepared samples require no provider. Restart after private configuration changes.

## Deployment when a target is chosen
1. Use a Node-compatible host, locked dependencies and production build. Supply private environment variables at runtime. Set APP_ORIGIN to the exact public HTTPS origin, without a path or trailing slash.
2. Put the loopback Node server behind HTTPS. deploy/nginx.conf.example is an uninstalled preparation template. Configure trusted ingress, upload/body deadlines and size caps before traffic.
3. The app bounds streamed bytes, body reads, provider response sizes, 45-second provider deadlines, 12 provider requests/minute and two concurrent provider requests per process. Multi-instance hosting additionally needs a shared per-client limiter and platform provider-budget controls.
4. Re-run HTTP/browser checks on the real hosted origin, including live PDF/text analysis, chat, cancellation and document isolation. Verify PDF workers, assets, errors and private configuration.
5. Confirm event rules, judge-access duration and provider quota. No event or hosted URL has been supplied. Remote CI has not run.

Remaining human work: independent content review, approximately five student testers, final video recording/editing and event-specific packaging. No invented feedback or learning gains.
