---
kb_id: information_3e0cd6eb3a3e
type: information
project: 数据流小站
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
    - https://weiya711.github.io/publications/asplos2026step.pdf
  related: ["information_e76e8bc0d581","information_ebf5ce83035d","information_2e039840a834"]
  derived_from: []
  supersedes: []
---

# Configuration Time-Multiplexing

Configuration time-multiplexing lets different branches use a common compute configuration at different times. A matrix datapath can process expert B and then expert A when they have the same structure but different weights. [STeP §5.3](https://weiya711.github.io/publications/asplos2026step.pdf)

## What changes between branches

[STeP](../information_e76e8bc0d581/index.en.md) merges work before a shared region, retains origin information and routes results back out. Origin determines weights and destination. Sharing the datapath does not permit using B's weights for A.

![Assume both paths can access either weight set. Each tile takes one interval. Vary A's work.](@asset/config-multiplex/trace.en.html?instance=config-multiplex)

## Idle time under skew

Five A tiles and one B tile on dedicated paths finish at time 5. With both paths serving A after B and no loading delay, six tiles finish in three intervals. Weight loading reduces the saving.

[Merged firing](../information_2e039840a834/index.en.md) shares weights within one issue. Time-multiplexing can change weights between issues.
