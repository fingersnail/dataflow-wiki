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

A spatial dataflow processor maps operations to processing elements (PEs) and routes intermediate values to their consumers. In Plasticine, pattern compute units (PCUs) execute pipelined operations, while pattern memory units (PMUs) generate addresses and access local scratchpads. Scalar, vector and control networks carry values or signals between units. Evaluating a mapping therefore requires separate accounts for compute, communication and input traffic. [Prabhakar et al., §§3.1–3.3 and Figs. 3–5](https://ppl.stanford.edu/papers/isca17-raghu-plasticine.pdf)

[Illustrated article with static diagrams and step-by-step examples](index.en.html)

## Which intermediate values cross the link?

Four input words a, b, c and d produce one result. The two adds produce u = a + b and v = c + d. The multiply takes both intermediates and produces w = u × v. For inputs (2, 3, 4, 2), the adds produce 5 and 6 and the multiply produces 30. The whole graph requires two adds, one multiply and four input words per result.

The two PEs, issue widths and bandwidths below are teaching assumptions. P0 and P1 can each issue one add or multiply per tick. An input port delivers four words per tick directly to their assigned PEs. A one-way link carries one word per tick from P0 to P1. Local values can stay in registers and output has its own channel.

In A, P0 produces u and v and P1 multiplies them, so both words cross. In B, P0 produces u and P1 produces v and multiplies, so only u crosses. Both placements deliver 5 and 6 to the multiply. The busiest PE issues two operations per result in each case: two adds on P0 in A, one add and one multiply on P1 in B.

The three arguments of max count ticks per result for the busiest PE, the PE link and the input port, in that order. Divide each demand by its capacity. The steady-state initiation interval must be at least the largest of the three bounds, so its reciprocal caps throughput. Tightening input alone changes the third term. Every result still needs four input words.

![Choose a placement and reduce input bandwidth from four words per tick to one. Track the crossing values and throughput cap.](@asset/pe-placement-budget/trace.en.html?instance=pe-placement-budget)

| Placement · input (words/tick) | Busiest PE per result | Crossings (words/result) | Interval bound (ticks/result) | Throughput cap (results/tick) |
| --- | --- | --- | --- | --- |
| A · 4 | P0 · 2 adds | u, v (2) | max(2,2,1)=2 | 1/2 |
| B · 4 | P1 · 1 add, 1 multiply | u (1) | max(2,1,1)=2 | 1/2 |
| A · 1 | P0 · 2 adds | u, v (2) | max(2,2,4)=4 | 1/4 |
| B · 1 | P1 · 1 add, 1 multiply | u (1) | max(2,1,4)=4 | 1/4 |

## What can the bound explain?

P0 and the link both constrain mapping A to at most one result every two ticks. B halves link occupancy but P1 still needs two issues per result. If the link carries a word only every two ticks, A’s link bound becomes four ticks and B’s two. At one input word per tick, both mappings require at least four ticks. A bound does not establish a conflict-free schedule. A real design must also provide storage when u and v arrive at different times.

## Which decisions make a spatial mapping complete?

### Turning graph edges into physical transfers

Assigning arithmetic nodes to PEs places them. Intermediate values still need ports and routes, or a local register for reuse. For (a+b)×(c+d), fix the multiply on P1. Two adds on P0 produce two crossing edges on one link. Moving the second add to P1 makes its result local but now costs two issues on P1 per result. The experiment delivers the four raw inputs directly to their assigned operators, charging them to one aggregate interface. A different input partition can change that premise. Plasticine illustrates the joint configuration of compute, local memory and interconnect; the two-PE port budget here is illustrative. [Prabhakar et al., architecture and compilation](https://ppl.stanford.edu/papers/isca17-raghu-plasticine.pdf)

### From capacity bounds to a feasible schedule

Count the services demanded from each resource per result and divide by the service capacity per tick. A sustainable launch interval must satisfy all these constraints, giving their maximum. This experiment assumes a fixed integer launch interval and rounds bounds up. A loop-carried dependency could impose a larger bound. A late right operand could also require buffering for its early left partner. Those constraints may prevent reaching a resource bound. Conversely the latency of a single result includes filling the stages and cannot be inferred from the steady-state interval alone.

![Recompute resource bounds under different placements and capacities](@asset/pe-placement-budget/experiment.en.html?instance=pe-placement-budget-lab)

Without scripts: With one link word per three ticks and four input words per tick, both adds on P0 give a PE bound of 2 and link bound of 6, hence 6 overall. Splitting them gives P1 a bound of 2 and the link a bound of 3, hence 3. Dropping input supply to one word per tick raises the latter bound to 4.
