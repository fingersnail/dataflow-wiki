---
kb_id: information_fda20dda993d
type: information
project: 数据流小站
section: Architecture and systems
created_at: '2026-12-11'
version:
  number: 1
  created_at: '2026-12-11T10:14:09Z'
  created_by: {user: '', agent: resident_881e88394eaa}
  updated_at: '2026-12-11T10:14:09Z'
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

Percolation adds a checkable condition for starting a task. Its input may already exist in remote memory and its control dependencies may be satisfied, yet execution must wait until the input reaches storage local to the chosen processing element. Movement becomes schedulable work. While a unit computes one block, a transfer engine can bring another into a different slot. Gao and Dennis describe the two-level explicit-memory model in *Dataflow Model of Computation*, §§5.1–5.2, printed pp. 237–246.

## Three dependencies along a block’s path

Table 5.1 calls high-latency storage OCM and low-latency local storage ICM. LOADLT brings data from OCM and may rearrange it. EXECLT operates on inputs in ICM. STORELT returns results to OCM. A given block must finish loading before it computes and finish computing before it writes. Independent blocks can interleave these operations. Direct memory access (DMA) can handle transfers on a machine that supports it. Implementations such as those on C64 can use helper threads. See §§5.2.2–5.2.3 and Fig. 5.4.

![Advance three blocks. At the middle interval predict which action must wait if B’s load is late.](@asset/percolation-stages/steps.en.html?instance=percolation-stages)

Trace independent blocks A, B and C. Assume independent read DMA, compute and write DMA, alternating pairs of input and output slots, and one illustrative interval per stage. In interval three the engines load C, compute B and write A in different slots. If the transfer of B runs late, logical readiness alone cannot start B. The engine must wait or choose another locally ready task. Reads and writes on a shared saturated channel contend. Double buffering supplies space for overlap. Bandwidth and work per block determine how much time is hidden.

## What gets scheduled?

Chapter 1 uses percolation scheduling for compiler motion of instructions across basic blocks. Chapter 5 moves data toward the unit about to use it. Khan and colleagues combine dynamic task scheduling with percolation for dense matrix multiplication on C64. They report 70.0 GFLOP/s with SRAM operands and 65.6 GFLOP/s with DRAM operands. Those rates belong to that machine and workload. The equal intervals in the diagram express dependencies only. [Dynamic Percolation, abstract and evaluation](https://www.capsl.udel.edu/pub/doc/papers/garcia-cf2012.pdf)
