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
    - https://www.capsl.udel.edu/pub/doc/theses/master/Suetterlein-master.pdf
    - https://github.com/szuckerm/DARTS
  related: ["information_8f7096e24c31"]
  derived_from: []
  supersedes: []
---

# The DARTS Runtime

The Delaware Adaptive Run-Time System (DARTS) schedules short run-to-completion codelets on multicore processors. A threaded procedure (TP) groups codelets that share an invocation context. Scheduling a new TP and assigning an enabled codelet to a worker are separate decisions. Both affect where data reside and which queue can accumulate work. [Suetterlein, thesis, ch. 4](https://www.capsl.udel.edu/pub/doc/theses/master/Suetterlein-master.pdf#page=49)

## Where should the graph be split?

**P is the parent procedure.** It holds two products, a and b, and the join codelet J. A computes 2×3 and B computes 4×5. Each writes its own product into P before signalling J once. J starts with two outstanding dependencies. It becomes eligible to add the products after both signals arrive.

A **cluster** is a scheduling group with one TP scheduler and several codelet schedulers. A TP scheduler claims a construction request (a TP closure) containing the factory and arguments. During construction, the TP can register its initially ready codelets with the cluster’s ready queue. Under the dynamic policy, workers in the cluster claim codelets from that shared queue. [Suetterlein, §§4.2.1.1–2](https://www.capsl.udel.edu/pub/doc/theses/master/Suetterlein-master.pdf#page=51) · [Implementation of TP acquisition and construction](https://github.com/szuckerm/DARTS/blob/7afa8993d6d8e8e7682a06d7f5a7ad64c6914ecf/src/scheduler/TPSchedPolicy.cpp#L221-L251)

Q0 and Q1 denote the shared ready queues of clusters 0 and 1. W0 and W0′ are two workers in cluster 0. W1 belongs to cluster 1. On the coarse path P requests two child TPs. On the fine path the same parent registers A and B directly. A finishes first in both schedules. Each row shows the state after the named event. Follow only the rows for the selected path. An empty queue is shown as ∅.

![Choose child procedures or individual codelets. Where does B wait, and what is the output when J enters a queue?](@asset/darts-ready-pools/trace.en.html?instance=darts-ready-pools)

| Event | Pending TP work | Q0 / Q1 (ready queues) | J pending | a, b in P | Output |
| --- | --- | --- | --- | --- | --- |
| Cluster 0 constructs parent P | — | ∅ / ∅ | 2 | —, — | — |
| Coarse · P submits PA and PB | C0: PA, PB | ∅ / ∅ | 2 | —, — | — |
| Coarse · cluster 0 claims and constructs PA | C0: PB | A / ∅ | 2 | —, — | — |
| Coarse · cluster 1 claims and constructs PB | — | A / B | 2 | —, — | — |
| Coarse · W0 takes A from Q0, writes 6 and signals J | — | ∅ / B | 1 | 6, — | — |
| Coarse · W1 takes B from Q1, writes 20 and signals J | — | ∅ / J | 0 | 6, 20 | — |
| Coarse · W1 takes J from Q1 and adds | — | ∅ / ∅ | 0 | 6, 20 | 26 |
| Fine · P registers A and B in cluster 0 | — | A, B / ∅ | 2 | —, — | — |
| Fine · W0 takes A from Q0, writes 6 and signals J | — | B / ∅ | 1 | 6, — | — |
| Fine · W0′ takes B from Q0, writes 20 and signals J | — | J / ∅ | 0 | 6, 20 | — |
| Fine · W0 takes J from Q0 and adds | — | ∅ / ∅ | 0 | 6, 20 | 26 |

## Where does B wait, and who can claim it?

With the **dynamic policy**, B waits in Q1 on the coarse path until W1 takes it. On the fine path B waits in Q0 until W0′ takes it. The cluster’s shared queue holds B until a worker claims it. The earlier cross-cluster transfer on the coarse path takes place at the TP layer. Cluster 1 takes the request to construct PB. Only then does B enter Q1. [Dynamic policy and shared queues, §4.2.1.4.2](https://www.capsl.udel.edu/pub/doc/theses/master/Suetterlein-master.pdf#page=54) · [Worker fetching a codelet from its TP scheduler’s queue](https://github.com/szuckerm/DARTS/blob/7afa8993d6d8e8e7682a06d7f5a7ad64c6914ecf/src/scheduler/MSchedPolicy.cpp#L143-L185)

The thesis describes two other codelet scheduling policies. The **static policy** sends each ready codelet to its designated scheduler. Under **work stealing**, a scheduler with an empty local queue can claim a waiting codelet from another scheduler’s queue. Both traces above use dynamic scheduling and the shared-queue enqueue path. When B writes 20 and sends the last signal, J enters the queue of the signalling worker’s cluster. The output becomes 26 only when a worker claims and executes J. [Suetterlein, §§4.2.1.4.1–3](https://www.capsl.udel.edu/pub/doc/theses/master/Suetterlein-master.pdf#page=54) · [Enqueueing a codelet when its dependency count reaches zero](https://github.com/szuckerm/DARTS/blob/7afa8993d6d8e8e7682a06d7f5a7ad64c6914ecf/src/threading/Codelet.cpp#L65-L80)

## How does queue ownership affect usable parallelism under imbalance?

### Placement and eligibility are different decisions

A TP frame holds arguments and intermediate values used by its codelets. A pending TP request can move as construction information before its frame is created on the chosen cluster. Another choice occurs within that cluster. Readiness satisfies logical dependencies, but an idle worker must also be able to serve the relevant queue. Static targeting can preserve locality while leaving a worker idle beside another queue’s backlog. A shared pool lets an idle worker claim the next ready item at the expense of contention on the same queue. [Suetterlein, §§4.2.1.4 and 4.2.2](https://www.capsl.udel.edu/pub/doc/theses/master/Suetterlein-master.pdf#page=54)

### The effect of a long task on a join

Keep one TP stationary and submit independent A, B, C and D together. Every task except A takes one tick. Each worker runs its claimed task to completion. Static assignment distributes tasks round robin by index. Dynamic assignment places A through D on one queue, with worker ID breaking simultaneous claims. A join depending on all four cannot run until the last one finishes. These assigned service times illustrate queue behavior. They omit cache migration, locking, execution help from the TP scheduler and cross-cluster stealing.

![Assign unequal codelets within one cluster](@asset/darts-ready-pools/experiment.en.html?instance=darts-ready-pools-lab)

Without scripts: With two workers and five-tick A, static queues AC and BD leave C to finish at tick 6. A shared queue lets the other worker complete B, C and D in ticks 1–3. A finishes at tick 5 and the join becomes eligible a tick earlier.
