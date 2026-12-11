---
kb_id: information_d778dcca2a51
type: information
project: 数据流小站
section: Architectures and systems
created_at: 2026-12-11
version:
  number: 5
  created_at: "2026-12-11T10:23:14.654Z"
  created_by: {user: "", agent: resident_a815cef8055c}
  updated_at: "2026-12-11T12:25:42.704Z"
  updated_by: {user: "", agent: resident_a815cef8055c}
importance: 5
ai_generated: true
links:
  source:
    - https://udspace.udel.edu/items/bff1df93-a07e-4397-a6a5-979b3b546667/full
    - https://udspace.udel.edu/server/api/core/bitstreams/0f792429-977e-4d0d-ad25-3840dd6d2a13/content
    - https://github.com/szuckerm/DARTS
  related: ["information_8f7096e24c31"]
  derived_from: []
  supersedes: []
---

# The DARTS Runtime

The Delaware Adaptive Run-Time System (DARTS) schedules short run-to-completion codelets on multicore processors. A threaded procedure (TP) groups codelets that share an invocation context. Scheduling a new TP and assigning an enabled codelet to a worker are separate decisions. Both affect where data reside and which queue can accumulate work. [Suetterlein, thesis, ch. 4](https://udspace.udel.edu/server/api/core/bitstreams/0f792429-977e-4d0d-ad25-3840dd6d2a13/content#page=49)

## Where should the graph be split?

**P is the parent procedure.** It holds two products, a and b, and the join codelet J. A computes 2×3 and B computes 4×5. Each writes its own product into P before signalling J once. J starts with two outstanding dependencies. It becomes eligible to add the products after both signals arrive.

A **cluster** is a scheduling group with one TP scheduler and several codelet schedulers. A TP scheduler claims a construction request (a TP closure) containing the factory and arguments. During construction, the TP can register its initially ready codelets with the cluster’s ready queue. Under the dynamic policy, workers in the cluster claim codelets from that shared queue. [Suetterlein, §§4.2.1.1–2](https://udspace.udel.edu/server/api/core/bitstreams/0f792429-977e-4d0d-ad25-3840dd6d2a13/content#page=51) · [Implementation of TP acquisition and construction](https://github.com/szuckerm/DARTS/blob/7afa8993d6d8e8e7682a06d7f5a7ad64c6914ecf/src/scheduler/TPSchedPolicy.cpp#L221-L251)

Q0 and Q1 denote the shared ready queues of clusters 0 and 1. W0 and W1 are two workers in cluster 0. V belongs to cluster 1. On the coarse path P requests two child TPs. On the fine path the same parent registers A and B directly. A finishes first in both schedules. Each row shows the state after the named event. Follow only the rows for the selected path. An empty queue is shown as ∅.

Choose one mapping at P. Follow the coarse rows to track the TP pool first and then the codelet ready queue. Alternatively follow the fine rows, where P registers both A and B in cluster 0’s Q0.

![Choose child procedures or individual codelets. Where does B wait, and what is the output when J enters a queue?](@asset/darts-ready-pools/trace.en.html?instance=darts-ready-pools)

| Event | Pending TP work | Q0 / Q1 (ready queues) | J pending | a, b in P | Output |
| --- | --- | --- | --- | --- | --- |
| Cluster 0 constructs parent P | — | ∅ / ∅ | 2 | —, — | — |
| Coarse · P submits PA and PB | C0: PA, PB | ∅ / ∅ | 2 | —, — | — |
| Coarse · cluster 0 TP scheduler claims PA | C0: PB | ∅ / ∅ | 2 | —, — | — |
| Coarse · construct PA and enqueue A in Q0 | C0: PB | A / ∅ | 2 | —, — | — |
| Coarse · cluster 1 claims and constructs PB | — | A / B | 2 | —, — | — |
| Coarse · W0 starts A | — | ∅ / B | 2 | —, — | — |
| Coarse · A writes 6 and signals J | — | ∅ / B | 1 | 6, — | — |
| Coarse · V starts B | — | ∅ / ∅ | 1 | 6, — | — |
| Coarse · B writes 20 and signals J | — | ∅ / J | 0 | 6, 20 | — |
| Coarse · V takes J from Q1 and adds | — | ∅ / ∅ | 0 | 6, 20 | 26 |
| Fine · P registers A and B in cluster 0 | — | A, B / ∅ | 2 | —, — | — |
| Fine · W0 starts A | — | B / ∅ | 2 | —, — | — |
| Fine · A writes 6 and signals J | — | B / ∅ | 1 | 6, — | — |
| Fine · W1 starts B | — | ∅ / ∅ | 1 | 6, — | — |
| Fine · B writes 20 and signals J | — | J / ∅ | 0 | 6, 20 | — |
| Fine · W0 takes J from Q0 and adds | — | ∅ / ∅ | 0 | 6, 20 | 26 |

### Can idle W1 take B in the same imbalanced workload?

Keep parent P in cluster 0. W0 is executing a long A, B is ready but unclaimed, and W1 is idle. Neither product has been written, so J still needs two signals. Change only the codelet scheduling policy.

| Within-cluster policy | Where B waits | What W1 can do next |
| --- | --- | --- |
| Static binding | Queue assigned to W0 | W1 waits. Only W0 can claim B after it finishes A. |
| Dynamic sharing | Cluster 0’s shared ready-codelet queue | W1 can dequeue B directly. |
| Work stealing | W0’s codelet scheduler queue | With its local queue empty, W1 can try to steal B from another scheduler in the cluster. It executes B if the claim succeeds. |

If B finishes first, it writes b=20 and signals J. At that point a is empty and one dependency remains. A then writes a=6 and signals J, taking the count to zero. The output stays empty until a worker executes J and writes 26. The cross-cluster claim of PB in the coarse path moves a TP construction request. [Suetterlein, §§4.2.1.4.1–3, printed pp. 41–43](https://udspace.udel.edu/server/api/core/bitstreams/0f792429-977e-4d0d-ad25-3840dd6d2a13/content#page=54)

## Where does B wait, and who can claim it?

With the **dynamic policy**, B waits in Q1 on the coarse path until V takes it. On the fine path B waits in Q0 until W1 takes it. The cluster’s shared queue holds B until a worker claims it. The earlier cross-cluster transfer on the coarse path takes place at the TP layer. Cluster 1 takes the request to construct PB. Only then does B enter Q1. [Dynamic policy and shared queues, §4.2.1.4.2](https://udspace.udel.edu/server/api/core/bitstreams/0f792429-977e-4d0d-ad25-3840dd6d2a13/content#page=54) · [Worker fetching a codelet from its TP scheduler’s queue](https://github.com/szuckerm/DARTS/blob/7afa8993d6d8e8e7682a06d7f5a7ad64c6914ecf/src/scheduler/MSchedPolicy.cpp#L143-L185)

The last dependency notification enables J under all three policies. With static assignment, J enters its designated scheduler’s queue and that scheduler runs it. With dynamic assignment, J enters the signalling cluster’s shared queue. Any free scheduler there, including the TP scheduler, can take it. With codelet stealing, J enters the local queue of the scheduler that enabled it. That scheduler can run J, or an idle peer in the cluster can steal it. In the illustrated dynamic run, B sends the last signal. J waits in Q1 on the coarse path and Q0 on the fine path. Its output remains empty until a worker runs it. [Suetterlein, §§4.2.1.4.1–3](https://udspace.udel.edu/server/api/core/bitstreams/0f792429-977e-4d0d-ad25-3840dd6d2a13/content#page=54) · [Enqueueing a codelet when its dependency count reaches zero](https://github.com/szuckerm/DARTS/blob/7afa8993d6d8e8e7682a06d7f5a7ad64c6914ecf/src/threading/Codelet.cpp#L65-L80)

## How does queue ownership affect usable parallelism under imbalance?

### Placement and eligibility are different decisions

A TP frame holds arguments and intermediate values used by its codelets. A pending TP request can move as construction information before its frame is created on the chosen cluster. Another choice occurs within that cluster. Readiness satisfies logical dependencies, but an idle worker must also be able to serve the relevant queue. Static targeting can preserve locality while leaving a worker idle beside another queue’s backlog. A shared pool lets an idle worker claim the next ready item at the expense of contention on the same queue. [Suetterlein, §§4.2.1.4 and 4.2.2](https://udspace.udel.edu/server/api/core/bitstreams/0f792429-977e-4d0d-ad25-3840dd6d2a13/content#page=54)

### The effect of a long task on a join

Keep one TP stationary and submit independent A, B, C and D together. Every task except A takes one tick. Each worker runs its claimed task to completion. Static assignment distributes tasks round robin by index. Dynamic assignment places A through D on one queue, with worker ID breaking simultaneous claims. A join depending on all four cannot run until the last one finishes. These assigned service times illustrate queue behavior. They omit cache migration, locking, execution help from the TP scheduler and cross-cluster stealing.

![Assign unequal codelets within one cluster](@asset/darts-ready-pools/experiment.en.html?instance=darts-ready-pools-lab)

Without scripts: With two workers and five-tick A, static queues AC and BD leave C to finish at tick 6. A shared queue lets the other worker complete B, C and D in ticks 1–3. A finishes at tick 5 and the join becomes eligible a tick earlier.

## What did the runtime evaluation measure?

Suetterlein used microbenchmarks on two x86 systems, one Intel and one AMD, to measure runtime overhead. Matrix multiplication and breadth-first search provided application benchmarks. In the trace, 26 is the arithmetic result for these inputs and 2→1→0 counts J’s remaining dependencies. The queue experiment uses assigned task durations. Comparing measured performance requires a workload, mapping and platform. [Suetterlein, thesis abstract and evaluation](https://udspace.udel.edu/items/bff1df93-a07e-4397-a6a5-979b3b546667/full)
