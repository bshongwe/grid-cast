# GRIDCAST contributor guide

GRIDCAST is a Stanford Probability for AI final project. Read this file and
`research/ASSUMPTIONS.md` before changing the model or its presentation.

## Working agreements
- Work in small feature branches and pull requests. Never commit feature work
  directly to `main`.
- Inspect the current branch and open PRs before starting work. Branch from
  the latest `main`; do not stack unrelated work or overwrite others' changes.
- Keep research calculations separate from React presentation code.
- Prefer small, single-purpose modules; aim for roughly 200 lines per file
  and 80 characters per line where practical.
- Use explicit types, descriptive names, pure functions, and deterministic
  tests. Avoid premature abstractions and broad refactors.
- Preserve the original dataset unchanged. Every derived dataset must be
  reproducible and document its transformations.
- Never invent observations, silently fill missing dates, or present imputed
  values as observed.
- Update `AI-NOTES.md` after meaningful work and decisions.

## Research decisions already made
- Seven states: 0, 1, 2, 3, 4, 5, 6.
- Daily time resolution.
- Primary daily aggregation: maximum recorded stage per date.
- Aggregation sensitivity: last recorded stage per date.
- Primary missing-data strategy: strict consecutive-day continuity.
- Sensitivity: bounded forward-fill and next-observation transitions.
- Hypothesis recorded before examining the data: 70% chance of Stage 4+
  following a Stage 6 day; confidence in the hypothesis: 75%.
- Validation must be chronological. The locked test set must not be used
  during model design, fitting, or parameter selection.

## Course website constraints
The course uploads only `app/`. Keep `app/App.tsx` as the default-exported
React entry point. Imports are restricted to React, Recharts,
styled-components, React Icons, SweetAlert2, KaTeX, and relative files inside
`app/`. The submitted app must work offline, contain no unsafe browser APIs,
and remain below 1 MB of code and 5 MB of data/assets. Keep text at least
16px, label controls, provide image alternatives, and ensure keyboard access.

Do not add packages to `package.json` without confirming course compatibility.
Run `node tools/check.mjs` after every change to `app/`. Run the project
tests and build before requesting review.

## Pull request workflow
1. Confirm `main` is current and inspect existing PRs.
2. Create one focused `feature/*` branch.
3. Implement and test only that feature.
4. Open a PR with scope, research impact, tests, and limitations.
5. Address CodeRabbit/Codex and CI feedback before merge.
6. Do not merge without the user's explicit approval.
