---
kb_id: information_ebf5ce83035d
type: information
project: 数据流小站
created_at: '2026-12-12'
version:
  number: 1
  created_at: '2026-12-12T05:43:53Z'
  created_by: {user: '', agent: resident_99d8c0d65e6d}
  updated_at: '2026-12-12T05:43:53Z'
  updated_by: {user: '', agent: resident_99d8c0d65e6d}
importance: 4
ai_generated: true
links:
  source:
    - https://weiya711.github.io/publications/asplos2026step.pdf
  related: ["information_85e2c1bd916a","information_98d33aadd2be","information_3e0cd6eb3a3e","paper_651e6532d91d"]
  derived_from: []
  supersedes: []
---

# Reassemble and EagerMerge

Reassemble collects results from designated inputs. EagerMerge takes available chunks and emits an additional selector stream recording their origins. The distinction determines how downstream operators recover branch identity. [STeP Figure 4](https://weiya711.github.io/publications/asplos2026step.pdf)

## Waiting for a branch

A returns 3, 4, S₁ and B returns 7, 8, S₁. The selectors choose A and then B. If B arrives first, Reassemble waits for A and takes all of 3, 4, S₁ before switching. Each selection names one branch, so each chunk ends a group and its boundary becomes S₂.

![Follow the dashed blue selector paths. When B arrives first, EagerMerge sends 7, 8, S₁ first and emits B on a separate selector stream.](@asset/merge-stream/trace.en.html?instance=merge-stream)

## Selecting several inputs

When the selector names both A and B, Reassemble can also take the available one first. Once an A chunk starts, the corresponding [stop token](../information_98d33aadd2be/index.en.md) must end it before switching. B's 7 cannot split A's 3 and 4.

After gathering a group, Reassemble raises the stop level to encode an added dimension. In [configuration time-multiplexing](../information_3e0cd6eb3a3e/index.en.md), retaining EagerMerge's selectors lets [Partition](../information_85e2c1bd916a/index.en.md) send results back to their branches.
