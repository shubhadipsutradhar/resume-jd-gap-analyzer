# Resume-to-JD Gap Analyzer & Outreach Drafter

For the GeeksforGeeks x OpenAI Build with Codex 1-Month Challenge. This browser-only tool compares pasted resume and job description (JD) text, shows which listed skills appear in both, and drafts outreach for the user to review.

## Repository map

- README.md covers setup, scoring, tests, and the project lifecycle.
- AGENTS.md gives contributor instructions.
- docs/plan.md defines MVP behavior, public functions and tests.
- index.html and styles.css provide the interface and presentation.
- src/app.js handles DOM events, rendering and clipboard access.
- src/parser.js, src/analyzer.js and src/drafter.js contain pure logic.
- tests/*.test.js exercise those modules with synthetic inputs.

Serve the folder through a static HTTP server to load browser modules.

## Commands

Run from the repository root using Node.js 22.7+ with default module detection.

- `node --version` checks the runtime.
- `node --test` runs all tests using the built-in runner.
- `node --test tests/core.test.js` runs the core suite.

Use ES modules and node:assert/strict. No packages are required for the tests. Check the number of tests discovered before reporting success.

## Guardrails

- Keep logic deterministic and independent of the DOM. Pass inputs explicitly and return new results without modifying caller data.
- Keep all processing in the browser. No backend, remote processing, analytics, API keys or other credentials.
- Use only synthetic data in examples, demos, fixtures and screenshots. Never commit personal resumes or contact details.
- Keep pasted text in memory only. Avoid logging it. Render user input as plain text.
- Describe missing skills as absent from the text. Never invent qualifications or automatically send outreach.
- Update docs/plan.md and the relevant tests when changing a public contract.

## Lessons from development and review

- Keep DOM, focus, validation, and clipboard access in src/app.js. Preserve errors on other fields when a user corrects one input.
- Invalidate stale results and copy feedback after edits. Ignore late clipboard responses for outdated drafts. Preserve manual selection when copying fails.
- Confirm before replacing user input with sample data. Keep labels and error hints associated with controls and verify keyboard focus after submission.
- Test LaTeX comments, escaped percentages, and plain-text percentages separately. Keep general keywords out of scoring and distinguish unavailable scores from zero.
- Build email paragraphs from structured values. Avoid search-and-replace on text containing user input.
- Add regression tests for logic fixes. For UI changes, check narrow and wide layouts, long keywords, sample loading, reset, and both clipboard outcomes in a browser.
- Keep .github/workflows/ci.yml aligned with the local test command. CI uses Node.js 24 and runs the unit suite on pushes and pull requests to main. Browser checks are separate.
