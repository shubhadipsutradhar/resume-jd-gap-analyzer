# Resume-to-JD Gap Analyzer & Outreach Drafter

## Problem and audience

Students, recent graduates and career switchers often compare the same resume with many job descriptions. They need to see which skills they have already documented, which terms deserve a second look and how to start a relevant conversation without overstating experience.

## MVP

1. Paste one plain-text resume and one JD. Optionally enter a role and company. Block analysis for blank inputs and identify each field that needs attention.
2. Extract skills locally using a small, visible vocabulary. Show recognized JD skills in two groups, **Mentioned in both** and **Not found in resume text**. Show the coverage calculation and explain that mentions alone cannot establish proficiency.
3. Generate an editable outreach message from shared terms. Allow manual copying and a Copy button. If clipboard access fails, preserve the text for manual selection.
4. Reanalysis replaces the previous results and draft. Clear resets inputs, results and draft. Keep everything in memory for the current page only.

## Non-goals

No PDF or DOCX import, OCR, job scraping, accounts, storage, backend, API calls, AI services, automatic sending or resume rewriting. No ATS prediction, candidate ranking, years-of-experience checks, required versus preferred weighting, or inference about negation or expertise. English skill labels only.

## Module contracts

Use named ES module exports. Signatures below use type notation for documentation. Each function is pure. The UI handles validation and passes strings, using an empty string for omitted optional fields.

### src/parser.js

- `normalizeText(text: string): string` lowercases, collapses whitespace runs to one space and trims. Preserve punctuation.
- `extractSkills(text: string): string[]` normalizes internally and returns unique canonical labels in first-mention order. Blank or unrecognized text yields an empty array.

Start with these canonical labels and additional aliases. Canonical spellings always match case-insensitively.

| Label | Additional spellings |
| --- | --- |
| JavaScript | JS |
| TypeScript | TS |
| Node.js | NodeJS, Node JS |
| React | React.js, ReactJS |
| HTML | HTML5 |
| CSS | CSS3 |
| Python | none |
| Java | none |
| SQL | none |
| Git | none |
| C++ | none |
| C# | none |

Match literal terms with no adjacent ASCII letter, digit, underscore, plus or hash. Prefer the longest match at a given position and skip its span before continuing. Thus Node JS yields only Node.js, JavaScript does not imply Java, and SQL does not match NoSQL. Punctuation such as a comma or slash can separate terms. Short aliases can produce false positives. Show the vocabulary so users can interpret results.

### src/analyzer.js

- `analyzeSkills(resumeSkills: readonly string[], jdSkills: readonly string[]): { matched: string[], missing: string[], coveragePercent: number | null }`

Accept canonical labels from extractSkills. Deduplicate both lists and partition unique JD labels in JD order by exact membership in the resume set. Ignore resume-only labels. Round 100 times the matched count divided by the unique JD count to the nearest integer, with halves rounded up. If no JD labels are recognized, return two empty arrays and null. The UI displays “No supported skills found in the job description” and omits the percentage. If only the resume lacks recognized labels, coverage is zero for a recognized JD.

### src/drafter.js

- `draftOutreach(role: string, company: string, matched: readonly string[]): string`

Trim role and company while preserving case. Use “the ROLE position” or “the open position” and append “ at COMPANY” only for a nonblank company. Use up to three distinct matched labels in input order, joined with a comma and space. Never pass missing skills into this function.

The draft is one paragraph. Replace bracketed fields with the phrases above.

> Hello, I’m interested in [position]. My resume mentions [skills]. Could we discuss what the team is looking for?

Omit the entire middle sentence when there are no matches, including when coverage is unavailable. Leave a single space between sentences. Add no dates, names or experience claims.

## Edge cases and interpretation

- Whitespace-only fields block the UI even though the parser accepts empty strings. A nonblank document with no recognized skills is valid.
- Repeated aliases count once. A JD saying “Java optional” or “no Java required” still contributes Java. Label the metric as vocabulary coverage.
- Treat markup in pasted text and role or company names as literal text. Clear stale results when source inputs change so earlier matches cannot appear under a new JD.

## Unit test plan

Use tests/core.test.js for all three modules. Run with `node --test`. All examples are synthetic.

| ID | Module | Input and expected result |
| --- | --- | --- |
| 01 | parser | Normalize mixed-case “  Node.JS” followed by a newline and “ SQL  ” to “node.js sql”. |
| 02 | parser | Extract from whitespace only and expect an empty list. |
| 03 | parser | “JS, JavaScript, js” yields JavaScript once. |
| 04 | parser | “JavaScript NoSQL GitHub” yields only JavaScript. |
| 05 | parser | “C++/C#, SQL.” yields C++, C#, SQL in order. |
| 06 | parser | “Node JS, NodeJS” yields only Node.js. |
| 07 | parser | “Python React.js HTML5 CSS3” yields Python, React, HTML, CSS. |
| 08 | parser | “Clear communication” yields an empty list. |
| 09 | analyzer | Resume Git, SQL, Java and JD Java, Python, SQL give matches Java, SQL, missing Python and 67% coverage. |
| 10 | analyzer | Resume SQL twice and JD SQL, SQL, Git give 50% and one match. |
| 11 | analyzer | Empty JD list gives empty groups and null coverage. |
| 12 | analyzer | Empty resume list and JD Git, SQL give both missing in order and 0%. |
| 13 | analyzer | Identical nonempty lists give 100% and no missing labels. |
| 14 | analyzer | Pass frozen arrays in different orders and verify JD ordering and unchanged inputs. |
| 15 | drafter | Role “  Intern ” and company “ Orbit Demo ” yield “the Intern position at Orbit Demo”. |
| 16 | drafter | Blank role and company with no matches yield exactly “Hello, I’m interested in the open position. Could we discuss what the team is looking for?” |
| 17 | drafter | Frozen matches SQL, SQL, Git, Python, Java yield “My resume mentions SQL, Git, Python.” and no Java. |
| 18 | drafter | Blank role with company Orbit Demo yields “the open position at Orbit Demo”. |
| 19 | drafter | Role Intern with blank company yields “the Intern position.” with no dangling preposition. |

## Manual acceptance check

Paste “Built a demo with JS and Git” and “JavaScript, SQL and Git”. Expect JavaScript and Git in both, SQL missing, 67% coverage and a draft mentioning only JavaScript and Git as skills. Edit and copy the draft, then test denied clipboard access. Verify blank-field feedback, literal markup rendering, stale-result clearing and reset. Confirm that analysis creates no network requests or persistent browser data.

## Implementation additions

src/app.js owns the DOM and clipboard. The following exports extend the original contracts.

- Parser `stripLatex(text: string): string` removes common LaTeX commands while keeping visible arguments. This is a best-effort text filter without macro expansion.
- Parser `tokenize(text: string): string[]` produces lowercase tokens. `filterStopWords(tokens: readonly string[]): string[]` removes common English function words. `skillMentions(text: string): string[]` keeps repeated canonical labels. `vocabulary: readonly string[]` lists supported skills.
- Analyzer `extractKeywords(text: string): string[]` lists up to eight non-stop words by frequency, keeping first occurrence order for ties. These are informational.
- Analyzer `analyze(resume: string, jd: string): ReturnType<typeof analyzeSkills> & { weights: Record<string, number>, earned: number, total: number, score: number | null, keywords: string[] }` adds one point per JD skill mention capped at three per canonical skill. A resume match earns that skill’s full weight. Score is the rounded percentage of points earned or null when total is zero. Review checkboxes do not affect scoring.
- Drafter `draftEmail(role: string, company: string, matched: readonly string[]): string` adds a subject, paragraph breaks and a signature placeholder.
