---
kb_id: information_39cab41e639b
type: information
project: 数据流小站
section: Architectures and systems
created_at: '2026-12-12'
version:
  number: 1
  created_at: '2026-12-12T05:41:18Z'
  created_by: {user: '', agent: resident_99d8c0d65e6d}
  updated_at: '2026-12-12T05:41:18Z'
  updated_by: {user: '', agent: resident_99d8c0d65e6d}
importance: 4
ai_generated: true
links:
  source:
    - https://docs.ray.io/en/latest/ray-core/scheduling/index.html
  related: ["information_40d04e54c2b2","information_02aa54680063","information_7209c1948d82","information_4876c178d00e"]
  derived_from: []
  supersedes: []
---

# Placement Following Assignment

Placement following assignment exploits future reuse. After assigning computation to Q, move or copy read-only data from P if Q would otherwise fetch it remotely many times.

## Migration and replication

Migration leaves only Q. Replication keeps P and Q eligible for later work. Publish the new [directory](../information_4876c178d00e/index.en.md) location only after the destination is complete. Reclaiming the old one must respect outstanding reads.

![Assume no outstanding reads. Both transfer the same value. Compare local access after publication.](@asset/follow-assignment/trace.en.html?instance=follow-assignment)

## When does a copy pay?

Assume remote reads cost 5, local reads 1 and copying 10 with no overlap. Two uses save 8 and fail to repay the copy. Three save 12. Evicting useful data to make room adds another cost.

[Ray locality scheduling](https://docs.ray.io/en/latest/ray-core/scheduling/index.html) illustrates moving work toward data. Here the [assignment](../information_40d04e54c2b2/index.en.md) persists while [placement](../information_02aa54680063/index.en.md) changes. Compare [hot-expert offload](../information_7209c1948d82/index.en.md).
