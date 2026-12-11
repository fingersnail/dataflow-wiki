---
kb_id: information_f570fed075a0
type: information
project: 数据流小站
created_at: '2026-12-11'
version:
  number: 2
  created_at: '2026-12-11T10:20:02Z'
  created_by: {user: '', agent: resident_ce392ffef8c0}
  updated_at: '2026-12-11T12:18:54Z'
  updated_by: {user: '', agent: resident_ce392ffef8c0}
importance: 5
ai_generated: true
links:
  source:
    - https://www.cs.columbia.edu/~sedwards/papers/kahn1974semantics.pdf
    - https://ptolemy.berkeley.edu/publications/papers/95/processNets/
  related: ["information_b080508f595a"]
  derived_from: []
  supersedes: []
---

# Kahn Process Networks

A Kahn process network connects sequential processes with directed first-in, first-out channels (FIFOs). Each channel has one writer and one reader. In the classic abstract model a write to an unbounded channel can proceed. A read on a specified empty channel blocks that process at that instruction until a value arrives. Fixed inputs and deterministic processes determine the streams the network can produce. [Gilles Kahn, *The Semantics of a Simple Language for Parallel Programming*](https://www.cs.columbia.edu/~sedwards/papers/kahn1974semantics.pdf#page=1)

## Process order and communication

A process retains a program position and local state. Each channel connects a writer and a reader, and the program names its read channel. Reading an empty channel suspends that process; a later token lets the same instruction complete. For deterministic processes communicating this way, input histories determine output histories. A scheduler can still change the wall-clock order of writes. [Kahn, §1](https://www.cs.columbia.edu/~sedwards/papers/kahn1974semantics.pdf#page=1)

## Implementation deadlock and channel capacity

Both programs below write twice before reading twice from their partner. One slot per channel leaves each process waiting for room on its second write. Neither can reach its reads. Two slots per channel suffice for this batch. Removing this particular write stall does not establish a fixed memory bound for arbitrary process networks. If Q runs alone up to its first read while X is empty, it waits for P. [Lee and Parks on bounded-memory scheduling](https://ptolemy.berkeley.edu/publications/papers/95/processNets/)

![Execute the next read or write](@asset/kahn-two-fifos/lab.en.html?instance=kahn-two-fifos-lab)

At capacity 1, run P, Q, P, Q. X holds [1] and Y holds [10]. Increase capacity to 2, finish the second writes and execute the four reads. P obtains [10,20] and Q obtains [1,2].

## What can the other process do while one waits?

Let X run from P to Q and Y from Q to P. P executes `write(X,1), write(X,2), read(Y), read(Y)` in order. Q executes `write(Y,10), write(Y,20), read(X), read(X)`. Both channels start empty and a read consumes one token. Run P first. It can finish both writes, then blocks on Y. Q can write to Y without waiting for P to receive anything, which releases P’s wait.

![Start from empty queues and choose unbounded or one-slot channels. Locate the read or write that stalls.](@asset/kahn-two-fifos/steps.en.html?instance=kahn-two-fifos)

| Event | X (P→Q) | Y (Q→P) | Observation |
| --- | --- | --- | --- |
| Start | ∅ | ∅ | — |
| P writes X twice | 1, 2 | ∅ | — |
| P reads empty Y | 1, 2 | ∅ | P waits for Y |
| Q writes Y twice | 1, 2 | 10, 20 | — |
| Both complete both reads | ∅ | ∅ | P: 10, 20 · Q: 1, 2 |
| Capacity 1, one write each | 1 | 10 | — |
| Both second writes stall | 1 | 10 | Both wait for space |

Running Q first changes which process waits first. P still reads 10 then 20 and Q reads 1 then 2. Each process respects its program order. A channel’s sole writer determines the order of writes and its reader takes the head. Neither process polls for emptiness or switches to whichever input happens to be ready. These constraints matter for determinacy. Determinacy alone does not guarantee progress: two processes that both read first can wait forever if neither channel has an initial token. [Lee and Parks, *Dataflow Process Networks*](https://ptolemy.berkeley.edu/publications/papers/95/processNets/)

## What changes if each FIFO has just one slot?

Reset both queues. Keep the process code but make writes block on full one-slot FIFOs. P writes 1 and Q writes 10. P now wants to write 2 and Q wants to write 20. Each waits for space that only a read can release, and both first reads are later than the blocked writes in program order. This is **deadlock introduced by bounded buffering**. Two slots per channel suffice for this example. Execution within a given memory budget requires separate analysis for a general network. [Lee and Parks, discussion of bounded-memory execution](https://ptolemy.berkeley.edu/publications/papers/95/processNets/)

In synchronous dataflow the compiler can also use fixed token counts per firing to derive a repetition vector. A general Kahn process follows its own program and can decide which designated channel to read next based on values already consumed. [How fixed rates lead to periodic schedules](../information_b080508f595a/index.en.md)
