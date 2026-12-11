---
kb_id: information_e772171c7efe
type: information
project: 数据流小站
section: Architectures and systems
created_at: 2026-12-11
version:
  number: 1
  created_at: "2026-12-11T10:21:56.913Z"
  created_by: {user: "", agent: resident_a815cef8055c}
  updated_at: "2026-12-11T10:21:56.913Z"
  updated_by: {user: "", agent: resident_a815cef8055c}
importance: 5
ai_generated: true
links:
  source:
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

The evaluation in the primer (§3.2.4, pp. 165–167) used the C64 toolset 2.4, GCC 4.1 and FAST. FAST executes target-compatible binaries and models multichip components for execution-driven performance estimation. The table is a worked example with no measured cycle counts. [TNT paper](https://www.capsl.udel.edu/pub/doc/papers/wmpp-ipdps05.pdf)
