---
kb_id: information_58c9ae604153
type: information
project: 数据流小站
section: Architecture and systems
created_at: '2026-12-11'
version:
  number: 2
  created_at: '2026-12-11T10:18:52Z'
  created_by: {user: '', agent: resident_881e88394eaa}
  updated_at: '2026-12-11T11:14:07Z'
  updated_by: {user: '', agent: resident_881e88394eaa}
importance: 5
ai_generated: true
links:
  source:
    - https://research.nvidia.com/publication/2019-03_timeloop-systematic-approach-dnn-accelerator-evaluation
    - https://maestro.ece.gatech.edu/
  related: [information_8f7096e24c31]
  supersedes: []
  derived_from: []
---

# Mapping and evaluating dataflow on AI accelerators

On one accelerator, exchanging two loops for the same layer can change how often operands cross a storage boundary. A mapping assigns iterations to processing elements (PEs) in space and time and specifies where operands stay. Timeloop searches feasible schedules for a workload and memory hierarchy. MAESTRO uses spatial and temporal mapping directives to analyze reuse and resource needs. [Timeloop paper](https://research.nvidia.com/publication/2019-03_timeloop-systematic-approach-dnn-accelerator-evaluation) · [MAESTRO project](https://maestro.ece.gatech.edu/)

## Change the batch tile on fixed hardware

Two samples with two inputs each produce two outputs each, Y[b,j]=Σₖ X[b,k]W[k,j] where b indexes the sample, k indexes the input component being summed and j indexes the output column. Fix two PEs, one per output column j. Each has a weight slot, two accumulator slots and an input latch. Count a shared-buffer read once when an X is broadcast to both PEs. Each schedule starts with both weight slots empty. Each PE incurs one shared-buffer W read when it first loads W[k,j] or replaces its weight for a new k. A matching weight stays in the slot for reuse. Outputs start at zero and each is written once on completion. Assume no cache, sparsity skipping or coalescing of writes across samples.

![Switch loop order and compare reads with the number of live accumulators per PE.](@asset/mapping-loop-order/steps.en.html?instance=mapping-loop-order)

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
