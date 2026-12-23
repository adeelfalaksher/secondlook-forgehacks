# Siftmark production verification

Date: 2026-12-23 (Pakistan). Siftmark application commit: `4990f5c282cf696593d8ad4ccc58000476a37658`. Production: https://secondlook-winter.vercel.app/. Vercel deployment: `dpl_SL5pQs2dr6WTdwUds1xSPHKCZ7md` (READY, production alias, HTTP 200).

## Build

- Original 1,026 historical SMS model parity cases passed; maximum probability difference 3.3306690738754696e-16.
- Six original behavior checks passed.
- 28 new synthetic review checks passed.
- Original ForgeHacks main branch remains unchanged at `303b38d16aef9335fbda42e83588919daab97fcf`.

## Live automated Chromium review

28/28 checks passed on the production URL. Confirmed brand, empty validation, delivery and link review, scholarship, recruiter, family contact, marketplace, investment, everyday text, Roman Urdu, expected-domain mismatch, invalid hostname, redacted clipboard copy, stale output invalidation, inert markup, local TXT import, Ctrl+Enter shortcut, clear/reset, verification guide, model/privacy view, zero observed page errors, no observed unexpected external requests, response security headers, and no horizontal overflow at 320, 390, 760, 1024 and 1536 px. A separate follow-up checked the Account access example (High-priority review), so all nine built-in examples were tested.

## Accessibility follow-up

Axe-core WCAG 2 A/AA and WCAG 2.1 AA tagged checks on the empty workspace (24 passes), account access report (26 passes), guide (17 passes) and privacy view (17 passes) reported zero automated violations; each had one incomplete item requiring manual review. These findings are not formal accessibility certification.

## Media

15 real browser screenshots of the redesigned deployed application were captured and uploaded to the Siftmark Devpost gallery with captions. The new thumbnail is an original 1536 × 1024 promotional illustration, not a screenshot.

## Limits

These are deterministic behavior, smoke, responsive, header and targeted accessibility checks, not independent penetration testing or evidence of real-world fraud detection performance. The app reviews pasted or imported text. It does not access inboxes, authenticate senders, analyze attachments, visit supplied links, or guarantee safety. The original historical SMS metrics do not apply to cross-channel review. Messages remain in application memory; the OS, site access logs, device extensions, and clipboard are out of scope.

## Original Winter verification

# Winter edition verification

Date: 2026-12-23 (Pakistan). Application commit: `31ef9abbf6f2a9dcbca6c349709e146e77069001`. Deployment: https://secondlook-winter.vercel.app/. Vercel deployment ID: `dpl_BdF4YB5D2TFfCyNKKmPWqQKzA8uf`.

## Build gate

Vercel executed `node tests/engine.mjs && node tests/winter.mjs` and completed successfully:

- Original held-out model parity: 1,026 messages, maximum probability difference 3.3306690738754696e-16.
- Six original behavior checks passed.
- 28 new synthetic checks passed.
- HTTP 200 from the production alias.

## Live Chrome smoke tests

| Example | Observed result |
| --- | --- |
| Fictional recruiter | High-priority review |
| Delivery | High-priority review |
| Account access | High-priority review |
| Family contact | High-priority review |
| Marketplace | High-priority review |
| Investment | Review suggested |
| Everyday message | No configured warning signs |
| Urdu/Roman Urdu | High-priority review |
| Scholarship | High-priority review |

Additional manual checks: pasted From/Reply-To mismatch, expected-domain mismatch, credential and URL warnings, injected HTML yielded zero result image elements, editing cleared previous output, empty input showed validation, and both verification guide and model/privacy views opened. Browser console error count: zero during these observed flows.

Responsive width checks: 320, 390, 768, 1024, 1440 px, all without horizontal overflow. The temporary viewport override was reset after testing.

## Deployed security headers

Observed HTTP response included Content-Security-Policy (same-origin scripts, styles and connections; denied framing and form submission), Strict-Transport-Security, X-Frame-Options DENY, X-Content-Type-Options nosniff, Referrer-Policy no-referrer, Permissions-Policy disabling camera/microphone/geolocation, and Cross-Origin-Resource-Policy same-origin.

## Boundaries

The application has no user-data backend, so database RLS is not applicable. No untrusted links are visited. Source and model are public. Raw message contents are intended to remain in browser memory. Static hosting logs and device/extension behavior are outside that boundary.

These are targeted implementation checks. No independent penetration test, accessibility certification, production fraud-detection accuracy, or completed full Playwright browser suite is claimed. Actual SMS, email or chat messages need to be pasted or imported as plain text; there is no automated inbox connection. Urdu/Roman Urdu cues are limited patterns.

The original ForgeHacks `main` branch was verified unchanged at `303b38d16aef9335fbda42e83588919daab97fcf`.
