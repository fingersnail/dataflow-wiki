---
kb_id: information_fa60f4415064
type: information
project: 数据流小站
created_at: '2026-12-11'
version:
  number: 3
  created_at: '2026-12-11T10:18:02Z'
  created_by: {user: '', agent: resident_ce392ffef8c0}
  updated_at: '2026-12-11T12:18:18Z'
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

With the inputs, initial tokens and observed outputs fixed, **determinacy** asks what result each completed execution produces. In the subtraction below, every order that completes delivers −2. **Liveness** asks whether the required result will eventually be produced. If the scheduler never runs B, the right operand never arrives and S produces no result. S has no output in that execution. When observing a stream, the result includes the order of values on its channel.

## Observations: values, channel histories and side effects

Choose an observation boundary before comparing runs. A port history records values and their order on that port. Two separate ports do not yet define a combined order. Adding a shared log creates an output that records which writer wins. Even with FIFO order on every edge, choosing which edge to read according to arrival timing can change the external stream. [Lee and Parks, §2.2](https://ptolemy.berkeley.edu/publications/papers/95/processNets/proceedings.pdf#page=9)

## When equal values conceal a scheduling choice

For input x, A emits x+1 and B emits 2x. Fixed-port subtraction yields 1−x. The merger allows two orders, but an observer can distinguish them only if x+1 differs from 2x. Try 1: both paths emit 2. One indistinguishable pair of runs does not establish determinacy for every input. Running only A while starving the enabled B prevents the subtraction from delivering a value.

![Schedule two producers and compare observations](@asset/determinacy-orders/lab.en.html?instance=determinacy-orders-lab)

Fork 3 and schedule B, A, S. The merged stream is 6, 4 and the difference is −2. Fork 3 again and run A, B, S. The stream is 4, 6 and the difference is still −2. With input 1, both merged streams are 2, 2.

## Does it matter which side of a subtraction finishes first?

Give two independent actors a copy of 3. A computes `3+1=4` for the left input of subtractor S. B computes `2×3=6` for the right input. Both arcs start empty. S must receive both tokens and subtract right from left. If B finishes first, its 6 still goes to the right port. Choose A or B to run first. The “Merger stream” column tracks a second graph in which a merger takes the place of S. Each input is a first-in, first-out (FIFO) channel. Values on a single channel come out in the order they entered it. The merger also chooses *between* the channels by forwarding each value as it arrives. If B delivers 6 before A delivers 4, the stream is `[6,4]`. Each input channel has kept its own order. [Lee and Parks, Fig. 1 and the nondeterminate merge, PDF pp. 8–9](https://ptolemy.berkeley.edu/publications/papers/95/processNets/proceedings.pdf#page=9)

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

The example fixes the initial state, input values and port wiring. A, B and S compute functions of their designated inputs, and the two producers share no writable state. If B is ready but never scheduled, allowing B to run can release S. A deadlock has a different cause: the remaining actors wait on conditions that none can satisfy. Both situations matter when arguing for eventual delivery.

In an abstract Kahn process network each one-way FIFO has unbounded capacity. A process that requests a read from a particular empty channel waits there. A writer can append without waiting for space. The example merger would have to test which input currently has data to select its next read. Kahn’s blocking-read rule excludes that operation. [Lee and Parks, §2.1](https://ptolemy.berkeley.edu/publications/papers/95/processNets/proceedings.pdf#page=4). [Merge example, PDF p. 9](https://ptolemy.berkeley.edu/publications/papers/95/processNets/proceedings.pdf#page=9)

Keep S and let A and B append “4” and “6” to one shared log. S still produces −2, but the log now counts as an observable output and its order can vary. A claim of determinacy must identify the channels or side effects being observed.
