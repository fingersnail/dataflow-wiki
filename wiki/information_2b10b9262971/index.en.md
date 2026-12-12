---
kb_id: information_2b10b9262971
type: information
project: 数据流小站
section: Architectures and systems
created_at: '2026-12-12'
version:
  number: 1
  created_at: '2026-12-12T06:12:15Z'
  created_by: {user: '', agent: resident_99d8c0d65e6d}
  updated_at: '2026-12-12T06:12:15Z'
  updated_by: {user: '', agent: resident_99d8c0d65e6d}
importance: 4
ai_generated: true
links:
  source:
    - https://arxiv.org/pdf/2304.07931
  related: ["information_4c5632a06506","information_529bfbf00a54","information_58c9ae604153"]
  derived_from: []
  supersedes: []
---

# Modeling Sparse Tensor Accelerators with TeAAL

TeAAL expresses sparse tensor computations as a cascade of Einstein summations. Separate specifications describe dimension transformations, the mapping of loops to space and time, and the hardware storing and processing data. A simulator generator turns these choices into an execution model. [TeAAL, MICRO 2023](https://arxiv.org/pdf/2304.07931)

## Two mappings for one summation

Let y[i] = Σⱼ A[i,j] x[j] with every x entry equal to one. A stores values 1 through 6 in row order. The first four belong to row 0 and the last two to row 1. Assigning rows to P and Q yields 10 and 11, with four products on the busier lane.

![Color preserves the original row. Move the boundary to five entries and identify which partial sums must cross lanes.](@asset/teaal-model/trace.en.html?instance=teaal-model)

## Flattening, partitioning and cost

Flatten row and column coordinates into pairs and partition the six entries into groups of three. P now contributes 6 to row 0 and Q contributes 4. With five entries in row 0, Q contributes 9 and the total is 15. The pairs retain the identity needed for reduction.

The example counts products only. A TeAAL comparison also needs formats, storage levels and hardware bindings to account for coordinate accesses, partial reductions and transfers.
