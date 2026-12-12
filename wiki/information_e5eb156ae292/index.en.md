---
kb_id: information_e5eb156ae292
type: information
project: 数据流小站
section: Architecture and systems
created_at: '2026-12-12'
version:
  number: 1
  created_at: '2026-12-12T10:10:00Z'
  created_by: {user: '', agent: resident_99d8c0d65e6d}
  updated_at: '2026-12-12T10:10:00Z'
  updated_by: {user: '', agent: resident_99d8c0d65e6d}
importance: 4
ai_generated: true
links:
  source:
    - https://arxiv.org/pdf/2606.20414
  related: ["information_4ffd73102ac4","information_70a8362ad307"]
  derived_from: []
  supersedes: []
---

# Adjacent-position event compression in ExSpike

Adjacent-position event compression (APEC) in ExSpike exploits spikes shared by nearby positions. When several positions accumulate the same weights, the hardware can identify common active channels, calculate a shared partial sum once and complete each position separately. [ExSpike preprint, 2026, Fig. 5](https://arxiv.org/pdf/2606.20414)

## Three channels and two positions

Channel weights from left to right are 2, 3 and 5. A has mask 110 and B has 101. Bitwise AND yields 100. Cache the first channel's contribution of 2. A adds 3 and B adds 5. Outputs remain 5 and 7, with three weight terms instead of four.

![Change B to 001. Inspect the common mask and both results. A set bit denotes a spike on that channel.](@asset/exspike-apec/trace.en.html?instance=exspike-apec)

## When sharing saves little

With B at 001 there are no shared events. Three terms remain. Intersection, caching and distribution also cost work. Even for two sparse positions, [effective operation counts](../information_70a8362ad307/index.en.md) alone cannot predict savings. Overlap and weight sharing matter.
