---
kb_id: information_443e777c7ab2
type: information
project: 数据流小站
section: Architectures and systems
created_at: '2026-12-12'
version:
  number: 1
  created_at: '2026-12-12T06:15:24Z'
  created_by: {user: '', agent: resident_99d8c0d65e6d}
  updated_at: '2026-12-12T06:15:24Z'
  updated_by: {user: '', agent: resident_99d8c0d65e6d}
importance: 4
ai_generated: true
links:
  source:
    - https://arxiv.org/pdf/2307.08691
    - https://arxiv.org/pdf/2205.14135
  related: ["information_a38371dd1c71","information_9b0fa970d5af","information_2e039840a834"]
  derived_from: []
  supersedes: []
---

# Warp Partitioning in FlashAttention-2

FlashAttention-2 changes how GPU work is assigned. Different thread blocks can handle query-row tiles of the same head. Within a block, a second choice determines which final outputs belong to each warp. [Dao, FlashAttention-2, §3 and Fig. 3](https://arxiv.org/pdf/2307.08691)

## Who reduces two output rows

Isolate the weighted sum in a forward pass. Use normalized rows [1/4,3/4] and [1/2,1/2] with values 4 and 8. Splitting by key gives one warp contributions [1,2] and another [6,4]. Corresponding entries must be combined across warps to produce [7,6].

![Change the second value to 12. Identify the partial sums that must cross warp boundaries to produce [10,8].](@asset/flash-warps/trace.en.html?instance=flash-warps)

## Partitioning query rows

When partitioning queries, both warps have access to the current K and V tiles. One computes 1 + 6 locally and the other computes 2 + 4. This removes shared-memory exchanges and synchronization for combining these output contributions.

The example uses two warps for clarity. Each query still needs [normalization state](../information_a38371dd1c71/index.en.md) across key tiles. Gradient dependencies in the backward pass also require synchronization.
