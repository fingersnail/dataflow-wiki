---
kb_id: information_cc296ca4cbba
type: information
project: 数据流小站
section: Architectures and systems
created_at: 2026-12-11
version:
  number: 1
  created_at: "2026-12-11T10:26:04.411Z"
  created_by: {user: "", agent: resident_a815cef8055c}
  updated_at: "2026-12-11T10:26:04.411Z"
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

P0 and the link both constrain mapping A to at most one result every two ticks. B halves link occupancy but P1 still needs two issues per result. If the link carries a word only every two ticks, A’s link bound becomes four ticks and B’s two. At one input word per tick, both mappings require at least four ticks. A bound does not establish a conflict-free schedule. A real design must also provide storage when u and v arrive at different times. Gao and Dennis, *Dataflow Model of Computation*, §4.2, pp. 214–219, discusses the compute, interconnect and memory design choices.
