---
kb_id: information_3dbec617f3a8
type: information
project: 数据流小站
created_at: '2026-12-11'
version:
  number: 4
  created_at: '2026-12-11T10:27:11Z'
  created_by: {user: '', agent: resident_ce392ffef8c0}
  updated_at: '2026-12-11T12:38:07Z'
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

A codelet is a short sequence of work scheduled as a unit. A regular codelet is **enabled** when all required input events have arrived. It is ready to run when its required resources are also available. Firing starts when the scheduler selects it with those resources. It then executes without preemption and signals its successors on completion. [Zuckerman et al., §§2.2–2.3, firing rule](https://www.capsl.udel.edu/pub/doc/papers/Zuckerman-EXADAPT2011.pdf#page=3)

## TP lifetime and private dependency state

An activation of a threaded procedure holds invocation parameters, local data and codelet dependency state. Several instances of the same TP type can be active. Completion of A in instance 1 and B in instance 2 satisfies one dependence in each. Reclaiming an instance early would leave late notifications without valid destinations. Its state must therefore remain available while work and externally referenced dependencies are outstanding. [Codelet execution model](https://www.capsl.udel.edu/pub/doc/papers/Zuckerman-EXADAPT2011.pdf)

## Enabled joins and dispatch order

The experiment tracks two joins and dispatches one at a time. Each invocation needs its own A and B. Even when both joins are eligible, delivery can occur in either order. Larger codelets reduce dispatch overhead but occupy their execution resource longer before completing. Splitting is appropriate when subsequent work needs another event. The Delaware Adaptive Runtime System (DARTS) implements the model, instantiating threaded procedures and scheduling codelets onto compute units. [Raskar et al., §§2.3–2.4](https://research.spec.org/icpe_proceedings/2023/proceedings/p161.pdf#page=2)

![Allocate execution opportunities across two TP activations](@asset/codelet-round-join/lab.en.html?instance=codelet-round-join-lab)

A1 publishes 2 and B2 publishes 4. Each join still lacks one event. A2 then publishes 4, enabling J2. Dispatch J2 to obtain 8. After B1 publishes 3, dispatch J1 to obtain 5.

## What does the last event after a fork establish?

A **threaded procedure** (TP) groups the codelet graph of an asynchronous invocation with the data its codelets use. In this example an entry forks work to A and B. They write 2 and 3 into separate slots in the TP instance and each signal join node J. The event says that the corresponding slot is available; the value remains in the slot. Assume the implementation’s synchronization makes the producer’s write visible before the successor reads it. [Codelet graphs and TPs, §2.3](https://research.spec.org/icpe_proceedings/2023/proceedings/p161.pdf#page=2)

![One TP activation forks round k into A and B. Two completion events release J. Continuing resets its count before the next fork.](@asset/codelet-round-join/graph.en.svg)

![Follow a fork and join inside one TP, then inspect how the next round reinitializes its dependencies.](@asset/codelet-round-join/steps.en.html?instance=codelet-round-join)

| Path / event | k | Valid A, B | Events needed | J state | J output | Caller events |
| --- | --- | --- | --- | --- | --- | --- |
| Fork at entry | 0 | —, — | 2 | Waiting | — | 0 |
| B publishes 3 | 0 | —, 3 | 1 | Waiting for A | — | 0 |
| A publishes 2 | 0 | 2, 3 | 0 | Enabled, unexecuted | — | 0 |
| Dispatch J | 0 | 2, 3 | 0 | Fired once | 5 | 0 |
| Continue: fork round 1 | 1 | —, — | 2 | Waiting | — | 0 |
| Only B publishes 4 in round 1 | 1 | —, 4 | 1 | Waiting for A | — | 0 |
| Exit: notify caller | 0 | 2, 3 | 0 | Fired once | 5 | 1 |

Both “A publishes 2” and “Dispatch J” show zero missing events. The former records the final event arriving; the output is still empty. The latter records selection with resources available, execution, and delivery of 5. Both producer notifications belong to round 0. [Zuckerman et al., §2.3](https://www.capsl.udel.edu/pub/doc/papers/Zuckerman-EXADAPT2011.pdf#page=3)

## How can the next loop iteration start in a valid state?

The last three rows describe two alternatives. From “Dispatch J”, continuing leads to the two round-1 rows. Exiting leads directly to the last row. Data slots hold numbers; a dash means that slot has no valid value for this round. In this example J’s dependency state tracks whether A and B have each signalled in the current round. The count is the number of outstanding signals. Continuing clears both completion records and invalidates both slots before the next fork. Exiting follows a different edge that sends one completion event to the caller.

Carrying an old completion record into the next round can enable J early. Making the first fork wait for J while J waits for that fork leaves neither able to start. A well-behaved graph avoids circular waits and cleans up its dependency state on completion so that another activation can start from the initial conditions. [Zuckerman et al., §2.4, well-behaved graphs and self-cleaning](https://www.capsl.udel.edu/pub/doc/papers/Zuckerman-EXADAPT2011.pdf#page=3)

Visibility of TP data also requires a memory model. If the notification could become observable ahead of the value it announces, a zero dependency count alone would not make J’s read safe. The implementation must supply the appropriate synchronization and memory ordering. The model specifies eligibility; a runtime such as DARTS handles concrete queues and placement. [Model and DARTS runtime](https://research.spec.org/icpe_proceedings/2023/proceedings/p161.pdf#page=2)

[The DARTS runtime](../information_d778dcca2a51/index.en.md) shows how queue placement and worker assignment implement the readiness rule.
