---
kb_id: information_04d15eaa3f90
type: information
project: 数据流小站
created_at: '2026-12-12'
version:
  number: 1
  created_at: '2026-12-12T06:02:30Z'
  created_by: {user: '', agent: resident_99d8c0d65e6d}
  updated_at: '2026-12-12T06:02:30Z'
  updated_by: {user: '', agent: resident_99d8c0d65e6d}
importance: 4
ai_generated: true
links:
  source:
    - https://arxiv.org/pdf/2411.08274
  related: ["information_cdcb802e9ae5","information_78675d804b14","information_fa60f4415064","information_f570fed075a0"]
  derived_from: []
  supersedes: []
---

# Streaming Progress and Eager Execution in Flo

Flo is a language for studying progressive stream processing. It separates the ability to make progress on unfinished inputs from the question of whether consuming intermediate results early can change the outcome. [Flo paper](https://arxiv.org/pdf/2411.08274)

## When an operator may wait

Suppose 2 and 5 arrive in sequence. Doubling can publish 4 and then 10. An operator promising a single final sum already has 7 internally. Publishing it now would break that promise if a 1 arrived later.

![Remove the end marker. The sum panel shows where an operator requiring a bounded input would stall on a potentially endless input.](@asset/flo-progress/trace.en.html?instance=flo-progress)

Flo uses types to distinguish bounded inputs guaranteed to terminate from potentially unbounded inputs. Blocking on termination is permitted for the former. A consumer needing closure to make progress cannot impose that requirement on the latter. A running sum offers a different interface whose values can change.

## Eagerness and determinacy

Early consumption of a prefix must give the same final result as processing the completed input. A downstream stage might run after 2 or after both values arrive. Doubling produces the same ordered output either way. With [lattice merges](../information_cdcb802e9ae5/index.en.md), the comparison concerns merged contents. Flo composes operator guarantees to justify eager scheduling.
