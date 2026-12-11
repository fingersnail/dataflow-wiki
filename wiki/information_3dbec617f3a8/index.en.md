---
kb_id: information_3dbec617f3a8
type: information
project: 数据流小站
created_at: '2026-12-11'
version:
  number: 3
  created_at: '2026-12-11T10:27:11Z'
  created_by: {user: '', agent: resident_ce392ffef8c0}
  updated_at: '2026-12-11T12:24:08Z'
  updated_by: {user: '', agent: resident_ce392ffef8c0}
importance: 5
ai_generated: true
links:
  source:
    - https://www.capsl.udel.edu/pub/doc/papers/Zuckerman-EXADAPT2011.pdf
    - https://research.spec.org/icpe_proceedings/2023/proceedings/p161.pdf
  related: ["information_d778dcca2a51"]
  derived_from: []
  supersedes: []
---

# The Codelet Execution Model

A codelet is a small unit of sequential work enabled by events. A regular codelet becomes ready when its required input events are present and can run once scheduled with the resources it needs. Under the model’s nonpreemptive execution assumption it finishes that unit of work and signals its successors. An arc can represent data availability, a resource becoming available, or a precedence constraint. [Zuckerman et al., Codelet program execution model](https://www.capsl.udel.edu/pub/doc/papers/Zuckerman-EXADAPT2011.pdf)

## TP lifetime and private dependency state

An activation of a threaded procedure holds invocation parameters, local data and codelet dependency state. Several instances of the same TP type can be active. Completion of A in instance 1 and B in instance 2 satisfies one dependence in each. Reclaiming an instance early would leave late notifications without valid destinations. Its state must therefore remain available while work and externally referenced dependencies are outstanding. [Codelet execution model](https://www.capsl.udel.edu/pub/doc/papers/Zuckerman-EXADAPT2011.pdf)

## Ready sets, selection order and granularity

The experiment tracks two joins and dispatches one at a time. Each invocation needs its own A and B. Even when both joins are eligible, delivery can occur in either order. Larger codelets reduce dispatch overhead but occupy their execution resource longer before completing. Splitting is appropriate when subsequent work needs another event. [DARTS runtime](../information_d778dcca2a51/index.en.md)

![Allocate execution opportunities across two TP activations](@asset/codelet-round-join/lab.en.html?instance=codelet-round-join-lab)

A1 publishes 2 and B2 publishes 4; no join is ready. A2 publishes 4, allowing J2 to deliver 8. B1 then publishes 3 and J1 delivers 5.

## What does the last event after a fork establish?

A **threaded procedure** (TP) groups the codelet graph of an asynchronous invocation with the data its codelets use. In this example an entry forks work to A and B. They write 2 and 3 into separate slots in the TP instance and each signal join node J. The event says that the corresponding slot is available; the value remains in the slot. Assume the implementation’s synchronization makes the producer’s write visible before the successor reads it. [Codelet graphs and TPs, §2.3](https://research.spec.org/icpe_proceedings/2023/proceedings/p161.pdf#page=2)

![One TP activation forks round k into A and B. Two completion events release J. Continuing resets its count before the next fork.](@asset/codelet-round-join/graph.en.svg)

![Follow a fork and join inside one TP, then inspect how the next round reinitializes its dependencies.](@asset/codelet-round-join/steps.en.html?instance=codelet-round-join)

| Event | k | A | B | Events needed |
| --- | --- | --- | --- | --- |
| Fork at entry | 0 | — | — | 2 |
| B completes | 0 | — | 3 | 1 |
| A completes | 0 | 2 | 3 | 0 |
| J fires once | 0 | 2 | 3 | 0 |
| Enter the next round | 1 | — | — | 2 |

B’s early signal cannot launch J by itself. The last event makes J ready. Only once scheduled can J consume the two events belonging to this round, read the slots and produce the result. This example models one firing per activation. If a computation needs a future dependency midway through its work, its continuation can be a successor enabled by that event.

## How can the next loop iteration start in a valid state?

Place a decision after J. On continuation, initialize two outstanding dependencies for the next round before the entry activates A and B. On exit, send one completion event to the caller. A stale event could let the next join through after just one producer reports. Conversely, making the first round wait for its own eventual completion would prevent it from starting. This loop starts its next activation after the preceding one completes.

Visibility of TP data also requires a memory model. If the notification could become observable ahead of the value it announces, a zero dependency count alone would not make J’s read safe. The implementation must supply the appropriate synchronization and memory ordering. The model specifies eligibility; a runtime such as DARTS handles concrete queues and placement. [Model and DARTS runtime](https://research.spec.org/icpe_proceedings/2023/proceedings/p161.pdf#page=2)

[The DARTS runtime](../information_d778dcca2a51/index.en.md) shows how queue placement and worker assignment implement the readiness rule.
