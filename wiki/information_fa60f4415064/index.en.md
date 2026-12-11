---
kb_id: information_fa60f4415064
type: information
project: 数据流小站
created_at: '2026-12-11'
version:
  number: 1
  created_at: '2026-12-11T10:18:02Z'
  created_by: {user: '', agent: resident_ce392ffef8c0}
  updated_at: '2026-12-11T10:18:02Z'
  updated_by: {user: '', agent: resident_ce392ffef8c0}
importance: 5
ai_generated: true
links:
  source:
    - https://ptolemy.berkeley.edu/publications/papers/95/processNets/
  related: []
  derived_from: []
  supersedes: []
---

# Determinacy of Dataflow Graphs

A graph has determinate input/output behavior if the same inputs and initial tokens yield the same observable results across legal executions. Results include the sequence of values on each output channel. A determinate graph can still have several ready actors, different intermediate states and different completion times. Gao and Dennis discuss this property for well-behaved static graphs in *Dataflow Model of Computation*, manuscript §1.2.3. [Lee and Parks, *Dataflow Process Networks*](https://ptolemy.berkeley.edu/publications/papers/95/processNets/)

## Does it matter which side of a subtraction finishes first?

Give two independent actors a copy of 3. A computes `3+1=4` for the left input of subtractor S. B computes `2×3=6` for the right input. Both arcs start empty. S must receive both tokens and subtract right from left. If B finishes first, its 6 still goes to the right port. Choose which actor runs first below. The arrival-order column describes a second graph on the same arrivals, with S replaced by a merger that forwards each value as it arrives.

![Choose which ready actor fires first. Compare subtraction at fixed ports with a first-arrival merger.](@asset/determinacy-orders/steps.en.html?instance=determinacy-orders)

| Step | S left | S right | S output | Merger stream |
| --- | --- | --- | --- | --- |
| Duplicate input 3 | — | — | — | ∅ |
| Run A first | 4 | — | — | 4 |
| Then run B | 4 | 6 | — | 4, 6 |
| A→B→S | — | — | −2 | 4, 6 |
| Run B first | — | 6 | — | 6 |
| Then run A | 4 | 6 | — | 6, 4 |
| B→A→S | — | — | −2 | 6, 4 |

## What assumptions make the result repeatable?

The example fixes the initial state, input values and port wiring. A, B and S each compute a function of designated inputs, and the two upstream actors do not modify shared external state. We compare executions that complete this computation. Starving an enabled actor can postpone the result. Eventual delivery requires separate assumptions about progress and deadlock. Kahn process networks provide another determinate model with deterministic processes making blocking reads from designated FIFOs. Choosing which channel to read by testing availability changes those assumptions. [Lee and Parks, process networks and determinacy](https://ptolemy.berkeley.edu/publications/papers/95/processNets/)

With the merger in place of S, the two schedules produce output streams `[4,6]` and `[6,4]`. Alternatively, keep S and let A and B append “4” and “6” to one shared log. S still produces −2, but the log now counts as an observable output and its order can vary. A claim of determinacy must identify the channels or side effects being observed.
