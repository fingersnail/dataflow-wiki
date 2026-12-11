---
kb_id: information_fda20dda993d
type: information
project: 数据流小站
section: Architecture and systems
created_at: '2026-12-11'
version:
  number: 2
  created_at: '2026-12-11T10:14:09Z'
  created_by: {user: '', agent: resident_881e88394eaa}
  updated_at: '2026-12-11T10:41:17Z'
  updated_by: {user: '', agent: resident_881e88394eaa}
importance: 5
ai_generated: true
links:
  source:
    - https://www.capsl.udel.edu/pub/doc/papers/garcia-cf2012.pdf
  related: [information_8f7096e24c31]
  supersedes: []
  derived_from: []
---

# The percolation execution model

Percolation adds a checkable condition for starting a task. Its input may already exist in remote memory and its control dependencies may be satisfied, yet execution must wait until the input reaches storage local to the chosen processing element. Movement becomes schedulable work. While a unit computes one block, a transfer engine can bring another into a different slot.

## Three stages along a block’s path

In this example, main memory holds the inputs and results. Local slots hold the blocks used by the compute unit. Computing a block depends on the completion of its read, and writing the block back depends on the completion of its computation. A second block with its own slot can load while the first is computing.

Trace three independent blocks A, B and C. For this teaching schedule, assume independent direct memory access (DMA) engines for reads and writes. Each transfers one block at a time, and one compute unit processes one block at a time. Inputs and outputs each alternate between two slots. A stage normally takes one illustrative interval. At the end of interval 2, choose whether B finishes loading on time or takes one extra interval.

![At interval 2 choose the duration of B’s read, then inspect all three units in interval 3.](@asset/percolation-stages/steps.en.html?instance=percolation-stages)

**B finishes reading on time**

| Interval | Read DMA | Compute | Write DMA |
| --- | --- | --- | --- |
| 1 | A | — | — |
| 2 | B | A | — |
| 3 | C | B | A |
| 4 | — | C | B |
| 5 | — | — | C |

**B takes one extra interval to load**

| Interval | Read DMA | Compute | Write DMA |
| --- | --- | --- | --- |
| 1 | A | — | — |
| 2 | B (start) | A | — |
| 3 | B (finish) | — | A |
| 4 | C | B | — |
| 5 | — | C | B |
| 6 | — | — | C |

Compare interval 3. B still occupies the read engine and input slot 1 is filling, so C’s read must wait. A has finished computing and neither B nor C is locally ready. Compute stays idle while the independent writer writes A. B finishes loading at the end of interval 3, computes in interval 4 and writes back in interval 5. If reads and writes share a saturated channel, overlap also depends on arbitration and bandwidth.

## What gets scheduled?

Elkin Garcia and colleagues used helper threads to move data for dense matrix multiplication on IBM Cyclops-64 (C64) and combined percolation with dynamic task scheduling. They report 70.0 GFLOP/s with SRAM operands and 65.6 GFLOP/s with DRAM operands. The diagram assumes two independent DMA engines. Threads perform the transfers in the experiment. [Author record](https://doi.org/10.1145/2212908.2212944) · [Dynamic Percolation, abstract and §§2–3](https://www.capsl.udel.edu/pub/doc/papers/garcia-cf2012.pdf)
