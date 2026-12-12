---
kb_id: information_a58b42e69154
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
    - https://doi.org/10.1109/TC.2023.3311948
  related: ["information_6b51e08230af","information_40924d60e466","information_58c9ae604153"]
  derived_from: []
  supersedes: []
---

# The Palace model and upstream supply limits

Palace is a model in [SongC](../information_6b51e08230af/index.en.md) for dependent tasks. It changes the Roofline vertical axis from operations per second to bytes processed per second. For B doing I operations per byte at peak capacity P operations per second, the compute bound is P/I bytes per second. Memory bandwidth adds a horizontal bound. [Lin et al., Section IV-B, Fig. 6](https://doi.org/10.1109/TC.2023.3311948)

## A third bound from the producer

Suppose B consumes only A's output and all rates count the same bytes. Per tick B can perform 16 operations and read 5 bytes. At 4 operations per byte B alone can sustain at most 4 bytes per tick. If A produces only 3, adding compute units cannot sustain 4.

![With supply doubled, change operations per byte from 4 to 2. The shortest bar in the second panel shifts from compute to memory.](@asset/palace-bound/trace.en.html?instance=palace-bound)

## Bounds and measurements

The minimum gives a steady-state ceiling in this example. Splitting A may add [access tasks](../information_40924d60e466/index.en.md). Synchronization and route contention can lower actual rates. The model guides which bottleneck to address. Candidate mappings still require evaluation.
