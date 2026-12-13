# AI notes

## Project setup
- Student supplied the GRIDCAST research question and the original
  seven-state, daily-resolution modelling decisions.
- Student recorded the pre-data hypothesis: 70% probability of Stage 4+
  after a Stage 6 day, with 75% confidence.
- AI assistance is being used to inspect the course starter, scaffold the
  repository, implement reproducible data processing, tests, and the
  offline research dashboard.
- All model outputs and claims must be validated against the original CSV.
  Preliminary figures discussed before repository setup are not treated as
  verified final results.

## Course-checker review fixes
- Raised the data-source attribution to the required 16px minimum.
- Expanded React Icons validation to accept all `react-icons/*` entry points.
- Added checks for side-effect, static, re-export, and dynamic imports.
- Restricted relative imports to paths contained within `app/`.
- Added regression tests for allowed and rejected import patterns.
- Updated template-literal tokenization to inspect JavaScript inside
  `${...}` expressions, including nested template literals and nested
  expressions, while continuing to ignore plain template text.
- Added regression coverage for prohibited and allowed dynamic imports,
  nonliteral dynamic imports, nested interpolation, and import-like text
  that appears only in template text.
