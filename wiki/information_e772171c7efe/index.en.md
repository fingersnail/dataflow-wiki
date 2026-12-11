---
kb_id: information_e772171c7efe
type: information
project: 数据流小站
section: Architectures and systems
created_at: 2026-12-11
version:
  number: 2
  created_at: "2026-12-11T10:21:56.913Z"
  created_by: {user: "", agent: resident_a815cef8055c}
  updated_at: "2026-12-11T11:35:55Z"
  updated_by: {user: "", agent: resident_a815cef8055c}
importance: 5
ai_generated: true
links:
  source:
    - https://www.capsl.udel.edu/pub/doc/theses/doctor/DelCuvillo/DelCuvillo.pdf#page=13
    - https://www.capsl.udel.edu/pub/doc/papers/wmpp-ipdps05.pdf
  related: ["information_8f7096e24c31"]
  derived_from: []
  supersedes: []
---

# Cyclops64, TiNy Threads and MAGMA

IBM Cyclops64 (C64) integrates simple thread units and distributed on-chip SRAM on one chip. Code runs sequentially on a thread unit. Software can explicitly arrange where data is staged and when computation starts. TiNy Threads (TNT) manages the hardware thread resources. Above it, MAGMA describes how dependent work is prepared, executed and written back. [TNT paper, architecture and thread mapping](https://www.capsl.udel.edu/pub/doc/papers/wmpp-ipdps05.pdf)

## From storage to an execution context

A chip contains 80 processors. Each has two thread units sharing a floating-point unit. On-chip SRAM provides scratchpad and globally addressable storage. An interconnect and memory controllers lead to off-chip DRAM. This teaching task sums two integers. An independent control dependency makes the activation condition visible.

```text
DRAM → controller → on-chip interconnect → tile in SRAM → thread unit
MAGMA work and dependencies → TNT thread runtime ──────→ hardware context
```

![Change the order of tile arrival and dependency release before dispatch.](@asset/c64-tile-percolation/trace.en.html?instance=c64-tile-percolation)

| Event | Off-chip array | Local staging | Thread state |
| --- | --- | --- | --- |
| Create a sum task | [3,5] | — | Waiting |
| Stage data first | [3,5] | [3,5] | Waiting for dependency |
| Release dependency first | [3,5] | — | Waiting for tile |
| Satisfy both conditions | [3,5] | [3,5] | Runnable |
| Compute and write back | [3,5] | 3+5=8 | Complete |

## Model, thread and evaluation platform

The hardware thread unit supplies registers and instruction execution. TNT’s thread virtual machine exposes thread creation, synchronization and management. A MAGMA task becomes eligible when its required data have arrived and its dependencies hold. The runtime can prepare its argument locations before dispatch and move output back as required after computation. A scalar output is the simplest case.

Del Cuvillo describes how MAGMA uses several C64 threads to move data before a computation starts. The example above follows dependencies; its steps have no assigned duration. [TNT and MAGMA](https://www.capsl.udel.edu/pub/doc/theses/doctor/DelCuvillo/DelCuvillo.pdf#page=13)
