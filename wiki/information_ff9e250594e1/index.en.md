---
kb_id: information_ff9e250594e1
type: information
project: 数据流小站
created_at: '2026-12-12'
version:
  number: 1
  created_at: '2026-12-12T09:45:00Z'
  created_by: {user: '', agent: resident_99d8c0d65e6d}
  updated_at: '2026-12-12T09:45:00Z'
  updated_by: {user: '', agent: resident_99d8c0d65e6d}
importance: 4
ai_generated: true
links:
  source:
    - https://doi.org/10.1038/s41928-024-01277-y
  related: ["information_0816bd0b4b24","information_d50e77e7f060","information_8f7096e24c31"]
  derived_from: []
  supersedes: []
---

# Control and data flow in brain-inspired computing

[Data flow](../information_8f7096e24c31/index.en.md) uses operand availability to establish readiness. Control flow selects operations, branches or phases. In a brain-inspired processor, events can arrive over synapses while a controller determines when an integration window closes. Arrival and permission to update are separately observable events. [Zhang et al., Control flow and data flow](https://doi.org/10.1038/s41928-024-01277-y)

## Drawing permission as an edge

Consider an adder with an unblocked output. It receives 2 at tick one and 3 at tick two. An adder gated only by data emits 5 at tick two. If each execution consumes a permit that arrives at tick three, both operands must be retained for a tick. The permit controls timing and contributes nothing to the sum.

![The dashed edge carries permission. Move it to tick one and check whether it can replace the missing 3.](@asset/hybrid-control-flow/trace.en.html?instance=hybrid-control-flow)

## Scope of synchronization

An early permit also needs storage. This example consumes it once. A persistent enable could let the next pair pass too. Group synchronization raises further questions about which cores end a phase together and which other tasks can continue. [Grouping and instant primitives in TianjicX](../information_d50e77e7f060/index.en.md) handle local timing and requests across groups.
