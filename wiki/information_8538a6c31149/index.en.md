---
kb_id: information_8538a6c31149
type: information
project: 数据流小站
created_at: '2026-12-12'
version:
  number: 1
  created_at: '2026-12-12T05:37:36Z'
  created_by: {user: '', agent: resident_99d8c0d65e6d}
  updated_at: '2026-12-12T05:37:36Z'
  updated_by: {user: '', agent: resident_99d8c0d65e6d}
importance: 4
ai_generated: true
links:
  source:
    - https://polyarch.cs.ucla.edu/papers/asplos2022-taskstream.pdf
  related: ["information_8e7348fee21c","information_78eda4a1920c","information_688c231f2929"]
  derived_from: []
  supersedes: []
---

# Tile Readiness and Firing Conditions

A ready tile is an assigned input available for computation at its core. Issuing an operation also depends on other operands, output capacity and execution resources.

## Four conditions

For matrix multiplication with one row per tile, the [DPT](../information_8e7348fee21c/index.en.md) must have pending work, the weights must be mapped and written, the output must accommodate this firing and the array must be idle. A positive count answers only the first question.

![Give both cores the same inputs but different weight progress. Watch when the counts fall.](@asset/tile-readiness/trace.en.html?instance=tile-readiness)

With three rows ready, two array rows and two output slots, two rows can run. Missing the final weight tile reduces this to zero. Completing the weights but leaving one output slot permits one row if short firings are supported.

## Resuming work

Keep the [tile flow](../information_688c231f2929/index.en.md) intact while output is blocked. Recheck eligibility when a consumer frees space. Compare a scheduled task waiting for its port in [TaskStream, §3.1](https://polyarch.cs.ucla.edu/papers/asplos2022-taskstream.pdf).
