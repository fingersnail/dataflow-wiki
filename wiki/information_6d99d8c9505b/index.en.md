---
kb_id: information_6d99d8c9505b
type: information
project: 数据流小站
section: Architectures and systems
created_at: '2026-12-12'
version:
  number: 1
  created_at: '2026-12-12T06:05:33Z'
  created_by: {user: '', agent: resident_99d8c0d65e6d}
  updated_at: '2026-12-12T06:05:33Z'
  updated_by: {user: '', agent: resident_99d8c0d65e6d}
importance: 4
ai_generated: true
links:
  source:
    - https://souradipghosh.com/files/2025.isca.nupea.pdf
  related: ["information_cc296ca4cbba","information_e1043f729809","information_49d2d238abb0"]
  derived_from: []
  supersedes: []
---

# NUPEA and Critical Load Placement

NUPEA provides nonuniform memory access across processing elements in a spatial array. The compiler can assign throughput-sensitive loads to elements with faster access. It can place the instruction statically even when its addresses are unknown. [NUPEA, ISCA 2025](https://souradipghosh.com/files/2025.isca.nupea.pdf)

## A recurrence amplifies latency

In a pointer chase p ← M[p], the first result supplies the second address. A side load z ← M[q] is independent. Assume access delays of 2 and 4 and ignore contention, computation and feedback overhead. The chain takes 8 time units at the slower site and 4 at the faster one.

![The dashed path returns the new address. Change the slow delay to 6 and compare the timelines. These latencies are illustrative.](@asset/nupea-memory/trace.en.html?instance=nupea-memory)

## The price of placement

The effcc compiler prioritizes loads on recurrences limiting loop initiation and also considers frequent inner-loop accesses. Fast sites are scarce and operands need routes. If z must also be ready, a slow delay of 6 keeps the whole group waiting until 6 even when the chain finishes at 4.
