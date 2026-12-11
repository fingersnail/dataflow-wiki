---
kb_id: information_f570fed075a0
type: information
project: 数据流小站
created_at: '2026-12-11'
version:
  number: 3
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

A **Kahn process network** (KPN) describes a set of sequential programs working on streams of values. The programs may run at different speeds. For the same input streams, an observer of any output channel should see the same sequence of values. In 1974 Gilles Kahn specified communication rules that give this property and a way to interpret networks with feedback using stream equations. [Kahn, original paper](https://www.cs.columbia.edu/~sedwards/papers/kahn1974semantics.pdf)

## Processes, channels and communication

A process executes its own program in order and retains local state. Each directed first-in, first-out channel (FIFO) has one writer and one reader. Writing appends a value. An abstract channel has unbounded capacity, so a writer can continue even when its reader is idle. A read removes the head of the channel named by the program. A read from an empty channel suspends the process at that instruction, preserving its local variables, its program position and the contents of the other channels. [Kahn, communication primitives](https://www.cs.columbia.edu/~sedwards/papers/kahn1974semantics.pdf#page=1)

Consider a merger that repeatedly reads X, emits the value, reads Y and emits that value. Supply 1 and 2 on X and 10 and 20 on Y. Even if both values on Y arrive first, the merger waits for X and emits 1, 10, 2, 20. A program can also read a Boolean and use it to choose whether its next read will come from X or Y. In both cases its state and the values it has read determine which channel it will wait for. [Lee and Parks, processes and merge](https://ptolemy.berkeley.edu/publications/papers/95/processNets/proceedings.pdf#page=4)

Change the merger to inspect both queues and take whichever input arrives first. With the same two input streams it can now emit either 1 or 10 first. A transiently empty queue reveals something about execution timing. Allowing the process to choose an input on this basis changes its semantics. A clock, random source or shared mutable variable can likewise supply an input omitted from the stream specification. [Lee and Parks, nondeterminate merge](https://ptolemy.berkeley.edu/publications/papers/95/processNets/proceedings.pdf#page=9)

## Determinacy in the presence of feedback

A stream can be finite or infinite. The stream `[1,2]` is a **prefix** of `[1,2,3]` because its first two values are already known. As a process reads more input, it can extend the output it has emitted. Earlier values retain their positions. Kahn's model also requires continuity. Every finite prefix of the output produced on a set of input streams is determined by finite prefixes of those inputs. This lets us reason from empty streams by extending the known prefixes. [Kahn, stream semantics](https://www.cs.columbia.edu/~sedwards/papers/kahn1974semantics.pdf#page=3) · [Lee and Parks, prefix ordering and fixed points](https://ptolemy.berkeley.edu/publications/papers/95/processNets/proceedings.pdf#page=5)

Consider a process that first emits 1, then repeatedly reads the feedback channel, adds 1 and emits the result. A distributor copies each output to a feedback channel and an observation channel. The process emits 1 without reading. When 1 comes back it can emit 2, then 3, and so on. The stream equation is `S = [1] followed by map(increment, S)`. Starting with the empty prefix gives `[] → [1] → [1,2] → [1,2,3]`. The values obtained this way form the **least fixed point** in prefix order. Remove the initial write of 1 and both processes start by waiting for input. The observed stream is empty. Determinacy permits that outcome. To obtain every value a network can produce, its scheduler must also give runnable processes a chance to execute.

## What changes with finite queues?

Let X run from P to Q and Y from Q to P. P writes 1 and 2 to X, then reads Y twice. Q writes 10 and 20 to Y, then reads X twice. Both queues start empty. Run P alone first using unbounded queues. It completes both writes, then waits at its first read of Y. Q can still write Y. Starting with Q instead changes which process waits first, but each eventually reads the same values in the same order.

![Choose unbounded or single-slot queues. Compare the first empty read with the first blocked write.](@asset/kahn-two-fifos/steps.en.html?instance=kahn-two-fifos)

| Configuration | Decisive step | Outcome |
| --- | --- | --- |
| Unbounded, P runs first | P writes twice and attempts to read empty Y | A write by Q allows that read to complete |
| One slot per channel | Both write once, then attempt their second writes | X=[1] and Y=[10]. Neither can reach its first read |
| Two slots per channel | Both finish their second writes and read twice | P receives 10,20 and Q receives 1,2 |

The second row is **artificial deadlock**. Waiting for space on a finite FIFO has added a blocking condition to the abstract program. Now let each program first read its incoming channel and write the value plus one to its outgoing channel, repeating forever. With both queues empty, even unbounded capacity cannot start the cycle. Put 1 on X initially and Q can read 1 and write 2 to Y. P can then read 2 and write 3 to X. The experiment lets you select the programs and initial contents and inspect the instruction at which each process waits. [Lee and Parks, bounded execution and scheduling](https://ptolemy.berkeley.edu/publications/papers/95/processNets/)

![Schedule P and Q one instruction at a time. Compare a blocked write, a blocked read, and feedback with an initial token.](@asset/kahn-two-fifos/lab.en.html?instance=kahn-two-fifos-lab)

## Relation to SDF and to machines

The model separates the streams a program denotes from the times at which a machine executes it. A software implementation can suspend tasks and store channel contents in memory. A hardware implementation can retain program position in a state machine and in-flight values in FIFOs. The implementer must choose storage, handle backpressure, wake waiting processes and schedule runnable work. Two slots resolve the bounded write stall above. A fixed storage budget needs a separate analysis for other networks. [Lee and Parks, execution models](https://ptolemy.berkeley.edu/publications/papers/95/processNets/)

When a process consists of repeated firings that read and write predetermined numbers of tokens on every port, [synchronous dataflow](../information_b080508f595a/index.en.md) can use those rates to construct schedules. A general Kahn process can read an integer n and then read n items from another port. Its output can still be determinate, although the amount consumed in that piece of work varies with the data and cannot directly be declared as one fixed-rate SDF firing.
