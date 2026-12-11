---
kb_id: information_cc296ca4cbba
type: information
project: 数据流小站
section: Architectures and systems
created_at: 2026-12-11
version:
  number: 3
  created_at: "2026-12-11T10:26:04.411Z"
  created_by: {user: "", agent: resident_a815cef8055c}
  updated_at: "2026-12-11T12:28:15.350Z"
  updated_by: {user: "", agent: resident_a815cef8055c}
importance: 5
ai_generated: true
links:
  source:
    - https://ppl.stanford.edu/papers/isca17-raghu-plasticine.pdf
  related: ["information_8f7096e24c31"]
  derived_from: []
  supersedes: []
---

# Designing Spatial Dataflow Processors

A spatial dataflow processor places graph operations on processing elements (PEs) and carries intermediate values over configured on-chip paths. Evaluating a mapping requires counting operations per PE, words per link and traffic per memory interface. Two mappings can produce identical results while consuming very different resources. [Prabhakar et al., Plasticine compute, memory and interconnect design](https://ppl.stanford.edu/papers/isca17-raghu-plasticine.pdf)

## Where should the two producers of a multiply go?

Each result consumes four independent input words, delivered directly to the PE that needs them. Output has a separate channel. Assume P0 and P1 can each issue one add or multiply per tick. Their one-way link carries one word per tick. Local intermediates can stay on a PE. Initially memory supplies four input words per tick. Mapping A places [u,v] on P0 and [w] on P1. Mapping B puts [u] on P0 and [v,w] on P1. In B only u crosses the link.

For each resource divide demand per result by capacity per tick to obtain a lower bound on initiation interval. The figures omit startup and buffer conflicts.

![Change the placement of the same graph and tighten memory bandwidth. Which bound dominates?](@asset/pe-placement-budget/trace.en.html?instance=pe-placement-budget)

| Event | Busiest PE demand | Shared link demand | Lower bound, cycles/result |
| --- | --- | --- | --- |
| Fix graph and traffic | 2 ADD + 1 MUL | Placement dependent | — |
| Put both adds on P0 | 2 ADD / result | 2 words / result | max(2,2,1)=2 |
| Compute v and w together on P1 | 1 ADD + 1 MUL / result | 1 word / result | max(2,1,1)=2 |
| Limit input to one word per tick | 2 ops / result | 1 or 2 words / result | max(2,≤2,4)=4 |

## What can the bound explain?

P0 and the link both constrain mapping A to at most one result every two ticks. B halves link occupancy but P1 still needs two issues per result. If the link carries a word only every two ticks, A’s link bound becomes four ticks and B’s two. At one input word per tick, both mappings require at least four ticks. A bound does not establish a conflict-free schedule. A real design must also provide storage when u and v arrive at different times.

## Which decisions make a spatial mapping complete?

### Turning graph edges into physical transfers

Assigning arithmetic nodes to PEs places them. Intermediate values still need ports and routes, or a local register for reuse. For (a+b)×(c+d), fix the multiply on P1. Two adds on P0 produce two crossing edges on one link. Moving the second add to P1 makes its result local but now costs two issues on P1 per result. The experiment delivers the four raw inputs directly to their assigned operators, charging them to one aggregate interface. A different input partition can change that premise. Plasticine illustrates the joint configuration of compute, local memory and interconnect; the two-PE port budget here is illustrative. [Prabhakar et al., architecture and compilation](https://ppl.stanford.edu/papers/isca17-raghu-plasticine.pdf)

### From capacity bounds to a feasible schedule

Count the services demanded from each resource per result and divide by the service capacity per tick. A sustainable launch interval must satisfy all these constraints, giving their maximum. This experiment assumes a fixed integer launch interval and rounds bounds up. A loop-carried dependency could impose a larger bound. A late right operand could also require buffering for its early left partner. Those constraints may prevent reaching a resource bound. Conversely the latency of a single result includes filling the stages and cannot be inferred from the steady-state interval alone.

![Recompute resource bounds under different placements and capacities](@asset/pe-placement-budget/experiment.en.html?instance=pe-placement-budget-lab)

Without scripts: With one link word per three ticks and four input words per tick, both adds on P0 give a PE bound of 2 and link bound of 6, hence 6 overall. Splitting them gives P1 a bound of 2 and the link a bound of 3, hence 3. Dropping input supply to one word per tick raises the latter bound to 4.
