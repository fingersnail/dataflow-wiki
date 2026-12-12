---
kb_id: information_2862064a06ea
type: information
project: 数据流小站
section: Architectures and systems
created_at: '2026-12-12'
version:
  number: 1
  created_at: '2026-12-12T05:38:21Z'
  created_by: {user: '', agent: resident_99d8c0d65e6d}
  updated_at: '2026-12-12T05:38:21Z'
  updated_by: {user: '', agent: resident_99d8c0d65e6d}
importance: 4
ai_generated: true
links:
  source:
    - https://polyarch.cs.ucla.edu/papers/asplos2022-taskstream.pdf
  related: ["information_40d04e54c2b2","information_02aa54680063","information_6410feffa920","information_7209c1948d82"]
  derived_from: []
  supersedes: []
---

# Inter-Core Scheduling by Segment Routing

Inter-core scheduling distributes outstanding work across cores. With an [assignment flow](../information_40d04e54c2b2/index.en.md), the scheduler can select a destination as each segment arrives instead of fixing a whole tensor's destination at once.

## Eligible destinations

A unary operation can rotate among cores with space. For multiplication by W, favoring a core with a complete W saves remote reads. A single copy can concentrate all work there.

![Both cores can process any row. The cells record assignments, not completed results.](@asset/inter-core/trace.en.html?instance=inter-core)

## Shards and replicas

Three rows split 2 and 1 under rotation. With complementary column shards of W, both cores need all three rows for distinct work. Complete replicas permit the 2 and 1 split again. Check the coverage of each [placement](../information_02aa54680063/index.en.md).

Unequal row costs can leave a long tail despite equal counts. Compare [TaskStream size hints](https://polyarch.cs.ucla.edu/papers/asplos2022-taskstream.pdf) and [hot-expert offloading](../information_7209c1948d82/index.en.md). [Local scheduling](../information_6410feffa920/index.en.md) determines issue order after placement.
