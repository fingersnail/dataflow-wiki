---
kb_id: information_4876c178d00e
type: information
project: 数据流小站
created_at: '2026-12-12'
version:
  number: 1
  created_at: '2026-12-12T05:35:49Z'
  created_by: {user: '', agent: resident_99d8c0d65e6d}
  updated_at: '2026-12-12T05:35:49Z'
  updated_by: {user: '', agent: resident_99d8c0d65e6d}
importance: 4
ai_generated: true
links:
  source:
    - https://ysshao.github.io/assets/papers/Buffet_ASPLOS19_Final.pdf
  related: ["information_688c231f2929","information_8e7348fee21c","information_7b6504c0f6ed","information_a1dbfc67403a"]
  derived_from: []
  supersedes: []
---

# Tensor Directory

A tensor directory records the locations, write progress and per-use consumption of each live tensor. Readers can share one stored value while advancing at different rates.

## Two reports

A written report announces a completed write and makes new tiles candidates for routing. A used report follows computation. Storage becomes reusable after all uses finish. Routing alone does not retire a tile.

![Gold shows writes or completed reads. Blue identifies original tiles eligible for reclamation.](@asset/tensor-directory/trace.en.html?instance=tensor-directory)

## Why use the minimum?

With six writes and consumed prefixes of six and four, the intersection is [0,4). Tiles 4 and 5 stay live. If U has consumed only two, live occupancy doubles to four. Taking the maximum would discard data U still needs.

This rule relies on ordered prefixes in a [tile flow](../information_688c231f2929/index.en.md). The directory determines safe positions, the [elastic pool](../information_7b6504c0f6ed/index.en.md) returns whole pages, and the [DPT](../information_8e7348fee21c/index.en.md) tracks pending local work. Compared with [Shrink in Buffets](https://ysshao.github.io/assets/papers/Buffet_ASPLOS19_Final.pdf), reclamation here must combine multiple readers.
