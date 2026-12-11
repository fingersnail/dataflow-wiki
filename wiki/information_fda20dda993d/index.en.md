---
kb_id: information_fda20dda993d
type: information
project: 数据流小站
section: Architecture and systems
created_at: '2026-12-11'
version:
  number: 6
  created_at: '2026-12-11T10:14:09Z'
  created_by: {user: '', agent: resident_881e88394eaa}
  updated_at: '2026-12-11T17:52:49Z'
  updated_by: {user: '', agent: resident_881e88394eaa}
importance: 5
ai_generated: true
links:
  source:
    - https://doi.org/10.1145/2212908.2212944
    - https://web.archive.org/web/20251206033005id_/https://www.capsl.udel.edu/pub/doc/papers/garcia-cf2012.pdf
    - https://udspace.udel.edu/server/api/core/bitstreams/ac387ba2-2f46-465d-9e13-b3dc45a7e22a/content
  related: [information_8f7096e24c31]
  supersedes: []
  derived_from: []
---

# The percolation execution model

Garcia and colleagues describe percolation as a data movement task with an explicit place in the execution order. A block can already exist in remote memory while the unit that will compute on it is still waiting for a local copy. The scheduler can arrange the transfer ahead of use when bandwidth and local storage permit. Computation on that block requires the transfer to finish. [Garcia et al., §2, “Percolation”](https://web.archive.org/web/20251206033005id_/https://www.capsl.udel.edu/pub/doc/papers/garcia-cf2012.pdf#page=2)

## When an input becomes available locally

In the Cyclops-64 implementation helper threads (HT) copy matrix tiles from DRAM to on-chip SRAM. Compute threads use arrived tiles, and completed output tiles return to DRAM. Once all predecessors of the input transfer finish, the transfer is ready. The scheduler assigns it to an available helper thread. When the copy finishes, the compute task has that input in SRAM. The lower diagram switches to three independent work items and separate read and write engines. In interval 3 T1 occupies the reader and compute waits for T1, while the writer already has T0’s result. The intervals encode dependencies and do not measure C64 throughput. [Garcia, Fig. 6.7 on movement and computation tasks](https://udspace.udel.edu/server/api/core/bitstreams/ac387ba2-2f46-465d-9e13-b3dc45a7e22a/content#page=71)

![Compare the real transfer path with teaching interval 3. Which write can finish?](@asset/percolation-stages/transfer-and-use.en.svg)

### Two buffer lifetimes

In the step diagram T0 occupies an input slot from its read in interval 1 until compute finishes in interval 2. Its output occupies a separate slot until the write finishes in interval 3. In the capacity experiment one slot stays assigned to the same block from read start through write completion. With only one such slot T1 starts reading in interval 4 at the earliest. Both schedules require local data, a free execution resource and result space; their allocation lifetimes differ.

## Three stages along a block’s path

Consider three tasks for one block. **Read** brings the input from main memory to a local slot. **Compute** uses that local input and produces a result. **Write back** returns the result to main memory. The two ordering constraints follow from what each task consumes. With a spare slot and an available transfer unit, another block can be read while the first computes. These are teaching stages illustrating the paper’s precedence relationships. [Garcia et al., §2](https://web.archive.org/web/20251206033005id_/https://www.capsl.udel.edu/pub/doc/papers/garcia-cf2012.pdf#page=2)

Trace three independent blocks T0, T1 and T2. For this teaching schedule, assume independent direct memory access (DMA) engines for reads and writes. Each transfers one block at a time, and one compute unit processes one block at a time. Inputs and outputs each alternate between two slots. A stage normally takes one illustrative interval. At the end of interval 2, choose whether T1 finishes loading on time or takes one extra interval.

![At interval 2 choose the duration of T1’s read, then inspect all three units in interval 3.](@asset/percolation-stages/steps.en.html?instance=percolation-stages)

**T1 finishes reading on time**

| Interval | Read DMA | Compute | Write DMA |
| --- | --- | --- | --- |
| 1 | T0 | — | — |
| 2 | T1 | T0 | — |
| 3 | T2 | T1 | T0 |
| 4 | — | T2 | T1 |
| 5 | — | — | T2 |

**T1 takes one extra interval to load**

| Interval | Read DMA | Compute | Write DMA |
| --- | --- | --- | --- |
| 1 | T0 | — | — |
| 2 | T1 (start) | T0 | — |
| 3 | T1 (finish) | — | T0 |
| 4 | T2 | T1 | — |
| 5 | — | T2 | T1 |
| 6 | — | — | T2 |

Compare interval 3. T1 still occupies the read engine and input slot 1 is filling, so T2’s read must wait. T0 has finished computing and neither T1 nor T2 is locally ready. Compute stays idle while the independent writer writes T0. T1 finishes loading at the end of interval 3, computes in interval 4 and writes back in interval 5. If reads and writes share a saturated channel, overlap also depends on arbitration and bandwidth.

## What the Cyclops-64 experiment measured

In the IBM Cyclops-64 experiment, helper threads moved input tiles Aᵢₖ and Bₖⱼ from off-chip dynamic RAM (DRAM) into on-chip static RAM (SRAM). Compute threads accumulated Cᵢⱼ from ready tiles. Once all products for that output tile had been accumulated, a transfer task copied Cᵢⱼ back to DRAM. Two buffers in SRAM let transfers for one tile overlap computation on another. [Garcia et al., §3, PDF p. 2](https://web.archive.org/web/20251206033005id_/https://www.capsl.udel.edu/pub/doc/papers/garcia-cf2012.pdf#page=2) · [Garcia’s dissertation, Fig. 6.7, PDF p. 71](https://udspace.udel.edu/server/api/core/bitstreams/ac387ba2-2f46-465d-9e13-b3dc45a7e22a/content#page=71)

In the teaching schedule, T0, T1 and T2 label three independent work items. Extending T1’s read keeps the reader busy in interval 3. Compute is idle and the separate writer can write T0. The matrix implementation takes input tiles Aᵢₖ and Bₖⱼ and accumulates Cᵢⱼ. The authors measure throughput in floating-point operations per second.

Garcia et al. measured dense matrix multiplication on IBM Cyclops-64 at **70.0 GFLOP/s with operands in SRAM** and **65.6 GFLOP/s with operands in DRAM**. The theoretical peak of this configuration was **80 GFLOP/s**. One GFLOP/s is one billion floating-point operations per second. The teaching intervals above specify the order of work on each block. [Abstract](https://web.archive.org/web/20251206033005id_/https://www.capsl.udel.edu/pub/doc/papers/garcia-cf2012.pdf#page=1) · [§4, experiment and Fig. 2](https://web.archive.org/web/20251206033005id_/https://www.capsl.udel.edu/pub/doc/papers/garcia-cf2012.pdf#page=3) · [Publisher record](https://doi.org/10.1145/2212908.2212944)

## Readiness and space constraints with explicit transfers

Track the completion of read, compute and write for each block. Compute requires local inputs, an available execution resource and space for the result. Prefetch also requires a free slot. Data dependencies, exclusive resources and buffer lifetime can all constrain one execution. Garcia and colleagues used helper threads for transfers on Cyclops-64. The experiment abstracts the resources as three exclusive servers. [Garcia et al., §§2–3](https://web.archive.org/web/20251206033005id_/https://www.capsl.udel.edu/pub/doc/papers/garcia-cf2012.pdf#page=2)

### Pipeline fill and the steady-state bottleneck

With unit stage times and enough slots, n blocks finish in n+2 intervals. The first still takes three intervals. Overlap improves the spacing of subsequent completions. If a block occupies a slot from read start through write completion, one slot forces the second read to wait for the first write. Even three independent servers then take 3n intervals.

### Vary the transfer time for T1 and the slot count

Read, compute and write T0, T1 and T2 in order. Release each slot on write completion. Triples give read, compute and write finish times, starting at time zero.

Trace a slot's occupancy bar from the start of its read to the end of its write. With one slot, T1 cannot start reading while T0 is writing. With enough slots, a prolonged read of T1 stalls its computation while the writer drains T0 from T0’s slot.

In this experiment each block holds one slot from the start of its read through the end of its write. The preceding timing diagram has two input slots and two separate output slots. Check which operation releases a slot when comparing the schedules.

![Vary the transfer time for T1 and the slot count](@asset/percolation-stages/lab.en.html?instance=experiment)

| Slots | Read time for T1 | T0 | T1 | T2 | Makespan |
| --- | --- | --- | --- | --- | --- |
| 3 | 1 | 1,2,3 | 2,3,4 | 3,4,5 | 5 |
| 3 | 2 | 1,2,3 | 3,4,5 | 4,5,6 | 6 |
| 1 | 2 | 1,2,3 | 5,6,7 | 8,9,10 | 10 |

[Standalone comparison table](index.en.html)
