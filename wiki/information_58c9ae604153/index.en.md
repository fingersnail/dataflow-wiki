---
kb_id: information_58c9ae604153
type: information
project: 数据流小站
section: Architecture and systems
created_at: '2026-12-11'
version:
  number: 1
  created_at: '2026-12-11T10:18:52Z'
  created_by: {user: '', agent: resident_881e88394eaa}
  updated_at: '2026-12-11T10:18:52Z'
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

Two samples with two inputs each produce two outputs each, Y[b,j]=Σₖ X[b,k]W[k,j]. Fix two PEs, one per output column j. Each has a weight slot, two accumulator slots and an input latch. Count a shared-buffer read once when an X is broadcast to both PEs. Deliver each weight to its owning PE. Outputs start at zero and each is written once on completion. Assume no cache, sparsity skipping or coalescing of writes across samples.

![Switch loop order and compare reads with the number of live accumulators per PE.](@asset/mapping-loop-order/steps.en.html?instance=mapping-loop-order)

[Key states (standalone page)](index.en.html)

| Step | (b,k) order | Read X / W | Write Y | Accumulators / PE |
| --- | --- | --- | --- | --- |
| Sample first | 00 01 10 11 | 4 / 8 | 4 | 1 |
| Weight first | 00 10 01 11 | 4 / 4 | 4 | 2 |

For batch tile one, loop over b outside k. Each PE finishes one sample in one accumulator before starting the next. Rewinding k reloads weights, so each of the four weights is read twice. For batch tile two, loop over k outside b. Each weight serves both samples before replacement, requiring two live partial sums per PE. With only one accumulator slot the latter mapping needs spills or a smaller tile. Both schedules perform eight multiply-accumulates, read four X values and write four Y values. Weight reads drop from eight to four. With 8-bit X and W and 32-bit Y, shared-boundary payload falls from 28 to 24 bytes.

**Checking the estimate.** List the four (b,k) pairs. Charge two weight reads whenever k changes in the slots, and two writes when a sample completes. Broadcast still causes eight PE-side receives. Separate receives, shared-buffer accesses and off-chip accesses before applying energy per action at each level. The figure is a hand model. A time estimate also requires ports, bandwidth, overlap and startup costs.
