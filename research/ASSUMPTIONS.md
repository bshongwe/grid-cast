# GRIDCAST research assumptions

**Status:** decisions recorded before implementation; analysis remains
exploratory until the source and derived data are independently validated.

## Research question
Can historical South African load-shedding patterns help estimate the
probability distribution of the next day's recorded load-shedding stage?

## Pre-data hypothesis
The student recorded an expected probability of **70%** that a day following
a Stage 6 day will have a stage of 4 or higher, with **75% confidence**.
This is a hypothesis to test, not a target for model fitting.

\[
P(X_{t+1}\geq 4\mid X_t=6)=0.70
\]

## State space
Use seven categorical states: \(S=\{0,1,2,3,4,5,6\}\). State 0 means
the maximum/last recorded stage for that date is zero in the chosen daily
aggregation. It must not be interpreted as proof that no load shedding
occurred anywhere in South Africa.

## Daily observation construction
The source contains irregular timestamped observations and multiple
observations on some dates. Consecutive CSV rows are not equal-duration
transitions.

- Primary aggregation: maximum recorded stage on each calendar date.
- Sensitivity aggregation: last recorded stage on each calendar date.
- Preserve the original timestamps and stage labels.
- The source has no verified timezone or geographic-area field. Do not infer
  either. Calendar-date interpretation must be documented.

The maximum is the highest stage observed on a date; it does not imply that
stage persisted for the entire day. The last observation is not necessarily
the stage at midnight or the next morning.

## Missing historical dates
Missing dates are unknown, not state 0.

- Primary strategy: strict continuity; use a transition only when both
  adjacent calendar dates have observed daily states.
- Sensitivity: bounded forward-fill, explicitly marking imputed dates and
  testing more than one short gap limit.
- Benchmark: consecutive recorded observations regardless of elapsed days.
  This is a next-observation model, not a daily transition model.

Compare sample sizes and results across strategies. Never conceal imputation.

## Markov model
For daily states, estimate a seven-by-seven transition matrix:
\[
P_{ij}=P(X_{t+1}=j\mid X_t=i)
\]
Use observed transition counts and row-normalized probabilities. Rows with no
outgoing observations are unsupported and must remain undefined. Any
smoothing must be declared as a model parameter and justified separately.

## Validation and leakage prevention
- Split chronologically, never randomly.
- Decide and document the cutoff before inspecting test outcomes.
- Fit transition probabilities and any model choices using training data only.
- Keep the test set locked until the model and evaluation plan are fixed.
- Compare with a persistence baseline that predicts the current stage again.
- Report sample sizes, uncertainty, and metrics; do not equate in-sample fit
  with forecasting ability.
- Test the Stage 6 to Stage 4+ hypothesis on held-out transitions as well as
  describing training estimates.

## Limitations
The source is sparse and irregular, with long gaps. It has only timestamp
and stage fields, no documented location or timezone, and no guarantee that
a record is a complete daily summary. A model based on this source is an
exploratory model of recorded stages, not an operational Eskom forecast.
