---
kb_id: information_cdcb802e9ae5
type: information
project: 数据流小站
created_at: '2026-12-12'
version:
  number: 1
  created_at: '2026-12-12T06:02:30Z'
  created_by: {user: '', agent: resident_99d8c0d65e6d}
  updated_at: '2026-12-12T06:02:30Z'
  updated_by: {user: '', agent: resident_99d8c0d65e6d}
importance: 4
ai_generated: true
links:
  source:
    - https://hydro-project.github.io/hydro/design_docs/2023-08_lattice_properties.html
    - https://arxiv.org/pdf/2411.08274
  related: ["information_04d15eaa3f90","information_f1cea02945ac","information_fa60f4415064"]
  derived_from: []
  supersedes: []
---

# Semilattice Merges in Dataflow

A join-semilattice provides a binary operation that combines two states into their least upper bound. In a distributed dataflow whose replicas only grow in this order, local merging can absorb reordering and duplication. [Hydro lattice properties](https://hydro-project.github.io/hydro/design_docs/2023-08_lattice_properties.html)

## Three laws

Under set inclusion, union gives the least upper bound. Commutativity allows swapping a and b. Associativity permits local grouping before combining results. Idempotence makes redelivery harmless. Replicas can converge if all contributions eventually arrive.

![Two workers report events a and b worth 2 and 3. Switch the retry and see which representation retains event identity.](@asset/lattice-merge/trace.en.html?instance=lattice-merge)

## Repeated events versus redelivery

Addition satisfies the first two laws. Retrying b changes the sum from 5 to 8. With immutable amounts and unique event IDs, merge a set of ID–amount pairs and sum afterwards. Two genuine purchases of 3 need different IDs.

Deleting an element shrinks a plain set. Union alone cannot communicate the retraction. One can retain deletion information or use [weighted changes](../information_f1cea02945ac/index.en.md) with delivery controls. [Flo](../information_04d15eaa3f90/index.en.md) studies eager execution across collection semantics.
