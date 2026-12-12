---
kb_id: information_a1dbfc67403a
type: information
project: 数据流小站
section: Architectures and systems
created_at: '2026-12-12'
version:
  number: 1
  created_at: '2026-12-12T05:39:42Z'
  created_by: {user: '', agent: resident_99d8c0d65e6d}
  updated_at: '2026-12-12T05:39:42Z'
  updated_by: {user: '', agent: resident_99d8c0d65e6d}
importance: 4
ai_generated: true
links:
  source:
    - https://arxiv.org/pdf/2106.02034
  related: ["information_45fef6d4e5c9","information_4876c178d00e","information_688c231f2929"]
  derived_from: []
  supersedes: []
---

# Packed Storage and Position Bitmaps

Packing stores retained rows contiguously. A position bitmap dedicates one bit to each original position. Later operators can use compact addresses while preserving source positions.

## Looking up both ways

Number A through E from 0 to 4 left to right. Keeping A, C and E gives 10101. One set bit precedes C so its packed index is 1. In reverse, packed index 1 selects the second set bit, at position 2.

![Switch to B, D and E. Compare indices below the same stored values.](@asset/position-bitmap/trace.en.html?instance=position-bitmap)

## What the bitmap preserves

With B, D and E the mask becomes 01011 and packed index 1 maps to 3. Using the packed index for position-dependent work would assign 1 in both cases. The bitmap cannot recover discarded values.

This requires stable compaction with one item per retained position. Reordering after [pruning](../information_45fef6d4e5c9/index.en.md) requires a permutation too. Compare selection in [DynamicViT](https://arxiv.org/pdf/2106.02034) with recording position.
