---
kb_id: information_a369ff2d7ed4
type: information
project: 数据流小站
created_at: '2026-12-12'
version:
  number: 1
  created_at: '2026-12-12T09:45:00Z'
  created_by: {user: '', agent: resident_99d8c0d65e6d}
  updated_at: '2026-12-12T09:45:00Z'
  updated_by: {user: '', agent: resident_99d8c0d65e6d}
importance: 4
ai_generated: true
links:
  source:
    - https://doi.org/10.1038/s41928-024-01277-y
  related: ["information_0816bd0b4b24","information_ff9e250594e1"]
  derived_from: []
  supersedes: []
---

# Encoding and processing errors in brain-inspired computing

[General-purpose brain-inspired computing](../information_0816bd0b4b24/index.en.md) allows approximation at two sites. Encoding can replace x with a lower-precision representation x′ before evaluating f. Processing can keep x and use a simpler f′. Both must be assessed at the output against the task's absolute error budget ε. [Zhang et al., Approximate computing and precise computing](https://doi.org/10.1038/s41928-024-01277-y)

## One error budget

Take f(x)=x² and ε=0.2. At 2.4 the exact result is 5.76. Rounding the input to 2 gives 4, an error of 1.76. The tangent line 4x−4 at 2 gives 5.6, an error of 0.16. These are numerical comparisons. Resource savings depend on implementation.

![Each panel compares an exact path on the left with an approximation on the right. Try 2.1 and check which error still exceeds the budget.](@asset/approximation-error/trace.en.html?instance=approximation-error)

## Close values can select different branches

The tangent error is exactly (x−2)² and grows with distance from 2. Even within budget, a [controller](../information_ff9e250594e1/index.en.md) that admits outputs above 5.7 takes different branches for 5.76 and 5.6. Such tasks need a decision check near the threshold and may require exact evaluation there.
