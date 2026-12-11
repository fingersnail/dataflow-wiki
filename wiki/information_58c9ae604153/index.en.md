---
kb_id: information_58c9ae604153
type: information
project: 数据流小站
section: Architecture and systems
created_at: '2026-12-11'
version:
  number: 4
  created_at: '2026-12-11T10:18:52Z'
  created_by: {user: '', agent: resident_881e88394eaa}
  updated_at: '2026-12-11T17:49:51Z'
  updated_by: {user: '', agent: resident_881e88394eaa}
importance: 5
ai_generated: true
links:
  source:
    - https://accelergy.mit.edu/timeloop.pdf#page=3
    - https://maestro.ece.gatech.edu/
  related: [information_8f7096e24c31]
  supersedes: []
  derived_from: []
---

# Mapping and evaluating dataflow on AI accelerators

On one accelerator, exchanging two loops for the same layer can change how often operands cross a storage boundary. A mapping assigns iterations to processing elements (PEs) in space and time and specifies where operands stay. Timeloop searches feasible schedules for a workload and memory hierarchy. MAESTRO uses spatial and temporal mapping directives to analyze reuse and resource needs. [Timeloop paper](https://accelergy.mit.edu/timeloop.pdf#page=3) · [MAESTRO project](https://maestro.ece.gatech.edu/)

Four samples each produce two output columns from two input components. In Y[b,j]=Σₖ X[b,k]W[k,j], b selects a sample, j an output column and k the input component being summed. Each of two PEs computes one column j. The batch tile size T is the maximum number of samples processed together before the group releases its weights.

## Why equal weight traffic can hide an infeasible mapping

Fix an output column j on the teaching hardware. The schedule uses k=0 for all three samples in the group before it switches to k=1. Each sample needs its own unfinished output. With two accumulator slots the third requires a schedule change or a spill. Three slots retain all three under the original schedule. The experiment counts planned transfers; quantifying spills also requires a replacement policy. [Timeloop on mapping and resource constraints](https://accelergy.mit.edu/timeloop.pdf#page=3)

![Trace three samples using one W[0,j]. Where can the third partial sum live?](@asset/mapping-loop-order/resident-sums.en.svg)

For four samples, two output columns and two input terms, T=2 forms groups 2+2 and T=3 forms 3+1. Each group loads a weight into each of two PEs for each k, so both plans read W 2×2×2=8 times. Peak live sums per PE are two and three respectively. Two slots admit T=2; three admit both.

With three slots per PE, both plans fit. Suppose each weight scalar is 1 B and the shared weight port delivers at most 2 B per cycle. Counting only W reads from the shared buffer, eight reads occupy this port for at least 8 × 1 B ÷ (2 B/cycle) = 4 cycles. Four samples require 4×2×2=16 multiply-adds. If each of the two PEs can perform at most one per cycle, computation takes at least 16÷2=8 cycles. Even with full overlap the layer needs at least max(4,8)=8 cycles. Startup, other transfers and stalls can extend execution. Timeloop accepts layer shape, hierarchy and mapping and reports accesses by level. MAESTRO accepts spatial and temporal mapping directives and estimates buffer requirements and latency. [Timeloop](https://accelergy.mit.edu/timeloop.pdf#page=3) · [MAESTRO](https://maestro.ece.gatech.edu/)

## Change the batch tile on fixed hardware

The animation follows just b0 and b1, the first group of the four-sample T=2 experiment. Weight-first reads two weight scalars for k=0 and two for k=1. Its final count of four covers this group alone. In the full run b2 and b3 form the second group, which reads four more. Each PE has a weight slot, two accumulator slots and an input latch. Count a shared-buffer read once when an X is broadcast to both PEs. Each schedule starts with both weight slots empty. Each PE incurs one shared-buffer W read when it first loads W[k,j] or replaces its weight for a new k. A matching weight stays in the slot for reuse. Outputs start at zero and each is written once on completion. Assume no cache, sparsity skipping or coalescing of writes across samples.

![Two samples from group 1 of the T=2 run. Compare sample-first and weight-first schedules.](@asset/mapping-loop-order/steps.en.html?instance=mapping-loop-order)

[Key states (standalone page)](index.en.html)

| Step | (b,k) order | Read X / W | Write Y | Peak live accumulator slots per PE |
| --- | --- | --- | --- | --- |
| Sample first | (0,0) (0,1) (1,0) (1,1) | 4 / 8 | 4 | 1 |
| Weight first | (0,0) (1,0) (0,1) (1,1) | 4 / 4 | 4 | 2 |

### After each of the first two iterations

Each schedule starts with empty slots. W reads and Y writes count both PEs cumulatively. The weight and accumulator slots belong to the PE for column 0. Slots A and B identify the samples whose partial sums are still live.

| End-of-iteration state | Sample first | Weight first |
| --- | --- | --- |
| First (b,k) | (0,0) | (0,0) |
| Weight slot | W[0,0] | W[0,0] |
| Slots A / B | sample 0 / empty | sample 0 / empty |
| Total W reads / Y writes | 2 / 0 | 2 / 0 |
| Second (b,k) | (0,1) | (1,0) |
| Weight slot | W[1,0] | W[0,0] |
| Slots A / B | empty / empty | sample 0 / sample 1 |
| Total W reads / Y writes | 4 / 2 | 2 / 0 |

With sample first, the PEs have written both columns of sample 0 and slot A is free for sample 1. With weight first, the second iteration reuses the k=0 weight. Both samples still need the k=1 term, so both slots in each PE remain occupied.

For batch tile one, loop over b outside k. Each PE finishes one sample in one accumulator before starting the next. Rewinding k reloads weights, so each of the four weights is read twice. For batch tile two, loop over k outside b. Each weight serves both samples before replacement, requiring two live partial sums per PE. With only one accumulator slot the latter mapping needs spills or a smaller tile. Both schedules perform eight multiply-accumulates, read four X values and write four Y values. Weight reads drop from eight to four. With 8-bit X and W and 32-bit Y, shared-boundary payload falls from 28 to 24 bytes.

**Checking the estimate.** Walk the four (b,k) pairs from empty weight slots. Each PE reads one W on the first load and on each change of k. Reuse adds zero reads. The four increments are 2+2+2+2=8 for sample first and 2+0+2+0=4 for weight first. When a sample finishes, each PE writes one column of Y. Broadcast still causes eight PE-side receives. Separate receives, shared-buffer accesses and off-chip accesses before applying energy per action at each level. The figure is a hand model. A time estimate also requires ports, bandwidth, overlap and startup costs.

## Search space and feasible mappings

Mapping search fixes the workload and hierarchy, then selects tile factors, loop order, spatial iteration placement and operands retained at each level. Each candidate must fit storage. A target rate also imposes bandwidth and port constraints. Compare energy and latency among executable candidates. Saving transfers of one operand can enlarge another operand's live set. [Timeloop](https://accelergy.mit.edu/timeloop.pdf#page=3) · [MAESTRO](https://maestro.ece.gatech.edu/)

### Tail tiles when a batch does not divide evenly

Take four samples, two input components and two output columns, with one PE per column. For a batch tile T, finish k=0 for its samples before k=1, loading weights afresh for each group. T=3 yields groups of three and one. It makes the same weight reads as T=2 but needs three simultaneous partial sums. With two slots one could reduce T to two or explicitly model spilling. Selecting the largest tile by reads alone can select an infeasible schedule.

### Change batch tiling and local capacity

Fix four samples. Inspect the planned groups, array-wide weight reads and peak accumulator demand, then check feasibility without spills.

Sample-first writes b0 back and frees its slot after the second term. Weight-first keeps one unfinished sum for each sample. Select T=3. With capacity two, the hatched b2 position marks a missing slot. Select capacity three to give b2 a slot. Both configurations plan eight W reads.

![Change batch tiling and local capacity](@asset/mapping-loop-order/lab.en.html?instance=experiment)

| Tile size | Slots per PE | Group sizes | Planned W reads | Peak slots / capacity | Fits without spills (1=yes) |
| --- | --- | --- | --- | --- | --- |
| 1 | 2 | 1+1+1+1 | 16 | 1/2 | 1 |
| 2 | 2 | 2+2 | 8 | 2/2 | 1 |
| 3 | 2 | 3+1 | 8 | 3/2 | 0 |
| 4 | 4 | 4 | 4 | 4/4 | 1 |
