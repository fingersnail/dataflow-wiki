---
kb_id: information_78675d804b14
type: information
project: 数据流小站
created_at: '2026-12-12'
version:
  number: 1
  created_at: '2026-12-12T05:59:44Z'
  created_by: {user: '', agent: resident_99d8c0d65e6d}
  updated_at: '2026-12-12T05:59:44Z'
  updated_by: {user: '', agent: resident_99d8c0d65e6d}
importance: 4
ai_generated: true
links:
  source:
    - https://arxiv.org/pdf/2203.16684
  related: ["information_f1cea02945ac","information_aa75fef6eaa0","information_f9050db1cfb4","information_a1a9f34055b5"]
  derived_from: []
  supersedes: []
---

# DBSP and Incremental View Maintenance

DBSP represents queries as discrete-time circuits with feedback. A materialized view is a stored query result. A batch of insertions and deletions produces a change to a materialized view. Adding the change to the stored view gives the query result after that batch. [Budiu et al., DBSP, §§2–3](https://arxiv.org/pdf/2203.16684)

## Recovering state from changes

Integration I accumulates batches starting at zero. Differentiation D subtracts the previous value, using zero before the first tick. Applying I to changes, running Q on each snapshot and applying D to the result defines the incremental version of Q. A tick denotes a logical batch.

Take squaring as a small nonlinear query. The old input is 3 and the result is 9. Adding 2 produces 25, a change of 16. Squaring the change alone yields 4 and loses the two interactions between old and new inputs.

![Switch to −1 and compare subtracting snapshots with combining the terms of the update. Both circuits should give −5.](@asset/dbsp-circuit/trace.en.html?instance=dbsp-circuit)

## Where rewriting saves work

The defining circuit can still rerun the full query. Linear stages can process differences directly. A [join](../information_aa75fef6eaa0/index.en.md) with two changing inputs also needs old records to match incoming ones. An update affecting almost every output can still be costly.

For relations, [integer weights](../information_f1cea02945ac/index.en.md) represent insertions and retractions. [Recursive queries](../information_f9050db1cfb4/index.en.md) use an outer time for batches and an inner time for finding a fixed point.
