---
kb_id: information_6410feffa920
type: information
project: 数据流小站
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
  related: ["information_78eda4a1920c","information_2862064a06ea","information_2e039840a834","information_f05cf9f62f25"]
  derived_from: []
  supersedes: []
---

# Intra-Core Scheduling

Intra-core scheduling selects the next [array firing](../information_78eda4a1920c/index.en.md) among jobs already assigned to one core. Identical [inter-core assignments](../information_2862064a06ea/index.en.md) can yield different first-result times.

## Consecutive service and rotation

With three unit jobs for A and two for B, both always eligible, consecutive service gives AAABB and rotation gives ABABA. Both take five intervals. A consumer of the first B result can start two intervals earlier under rotation.

![C shows all issues. The B row highlights B issues on that same array. Add one A job and locate the first B.](@asset/intra-core/trace.en.html?instance=intra-core)

## Relieving congestion

Near buffer capacity a core can favor consuming local data or defer local writes. Another outstanding reader may prevent immediate reclamation. Giving priority to gates or pruning can reveal downstream work sooner.

After selecting an entry, a core may [merge work](../information_2e039840a834/index.en.md) or [wait briefly](../information_f05cf9f62f25/index.en.md). When comparing with [Delta's ready queue](https://polyarch.cs.ucla.edu/papers/asplos2022-taskstream.pdf), track both order and rows per issue.
