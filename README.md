# Resume-to-JD Gap Analyzer & Outreach Drafter

Built for the GeeksforGeeks x OpenAI Build with Codex 1-Month Challenge.

Compare a resume with a job description (JD), review skills missing from the resume text, and draft a cold email using shared skills. The app processes text in browser memory. It requires no account, backend, or API key.

[Open the live demo](https://shubhadipsutradhar.github.io/resume-jd-gap-analyzer/)

## Features

- Paste plain text or common LaTeX markup, or choose **Load sample** to try synthetic data.
- Review shared skills, a checklist of skills absent from the resume text, and up to eight frequent JD keywords.
- Compare **coverage** (the percentage of distinct JD skills mentioned in the resume) with **weighted match** (one point per JD mention, capped at three per skill). A resume mention earns the full weight for that skill.
- Enter an optional job title and company to tailor an editable email. Review the draft, replace the signature placeholder, and copy it. The app never sends email.
- Use **Clear** to reset the inputs and draft. Copy any edits you want to keep before changing the inputs.

Scoring recognizes 12 skills and their aliases. General keywords do not affect the score. Optional and negated mentions can count, and a match does not establish proficiency. If the JD has no supported skills, the score is unavailable. See [the project plan](docs/plan.md) for the vocabulary and scoring rules.

## Local setup

1. Install Node.js 24 with npm and open a terminal in the repository root.
2. Run `npx --yes http-server@14.1.1 . -a 127.0.0.1 -p 8080 -c-1` and open [the local app](http://127.0.0.1:8080). The first run may download the static server. Press Ctrl+C to stop it.

## Tests

From the repository root, run the built-in Node.js test runner. No dependency installation is required.

```sh
node --test
```

[GitHub Actions](.github/workflows/ci.yml) runs the same command on pushes to `main` and pull requests targeting `main`.

## Project lifecycle

| Stage | Work |
| --- | --- |
| 1. Understand | Identify where job seekers need help comparing a resume with a role. |
| 2. Plan | Define the MVP, module contracts, edge cases, and test cases. |
| 3. Build | Implement local parsing, scoring, email drafting, and the responsive interface. |
| 4. Test | Check pure functions with synthetic inputs and exercise browser interactions. |
| 5. Review | Fix parsing, accessibility, layout, and clipboard issues and add regression tests. |
| 6. Document | Record setup instructions, scoring limits, and contributor guidance. |
| 7. Ship | Publish the app on GitHub Pages and check the public URL. |
| 8. Automate | Run the test suite on pushes to main and pull requests targeting main. |

[Read the Codex evidence pack](docs/codex-evidence-pack.md)
