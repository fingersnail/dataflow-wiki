---
kb_id: information_fda20dda993d
type: information
project: 数据流小站
section: Architecture and systems
created_at: '2026-12-11'
version:
  number: 3
  created_at: '2026-12-11T10:14:09Z'
  created_by: {user: '', agent: resident_881e88394eaa}
  updated_at: '2026-12-11T12:23:19Z'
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

## Readiness and space constraints with explicit transfers

Track the completion of read, compute and write for each block. Compute requires local inputs, an available execution resource and space for the result. Prefetch also requires a free slot. Data dependencies, exclusive resources and buffer lifetime can all constrain one execution. Garcia and colleagues used helper threads for transfers on Cyclops-64. The experiment abstracts the resources as three exclusive servers. [Garcia et al., §§2–3](https://doi.org/10.1145/2212908.2212944)

### Pipeline fill and the steady-state bottleneck

With unit stage times and enough slots, n blocks finish in n+2 intervals. The first still takes three intervals. Overlap improves the spacing of subsequent completions. If a block occupies a slot from read start through write completion, one slot forces the second read to wait for the first write. Even three independent servers then take 3n intervals.

### Vary the transfer time for B and the slot count

Read, compute and write A, B and C in order. Release each slot on write completion. Triples give read, compute and write finish times, starting at time zero.

![Vary the transfer time for B and the slot count](@asset/percolation-stages/lab.en.html?instance=experiment)

| Slots | Read time for B | A | B | C | Makespan |
| --- | --- | --- | --- | --- | --- |
| 3 | 1 | 1,2,3 | 2,3,4 | 3,4,5 | 5 |
| 3 | 2 | 1,2,3 | 3,4,5 | 4,5,6 | 6 |
| 1 | 2 | 1,2,3 | 5,6,7 | 8,9,10 | 10 |

[Standalone comparison table](index.en.html)
