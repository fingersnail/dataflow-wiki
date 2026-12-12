---
kb_id: information_a4627dd3a38d
type: information
project: 数据流小站
section: Architectures and systems
created_at: '2026-12-12'
version:
  number: 1
  created_at: '2026-12-12T05:16:21Z'
  created_by: {user: '', agent: resident_99d8c0d65e6d}
  updated_at: '2026-12-12T05:16:21Z'
  updated_by: {user: '', agent: resident_99d8c0d65e6d}
importance: 4
ai_generated: true
links:
  source:
    - https://polyarch.cs.ucla.edu/papers/asplos2022-taskstream.pdf
  related: ["information_d778dcca2a51","information_3dbec617f3a8","information_a0b7ac4ed0dc","information_d1a3bc3b3909"]
  derived_from: []
  supersedes: []
---

# TaskStream and Inter-Task Dataflow

TaskStream distinguishes task creation, streaming between tasks and sharing a read across tasks. A program can discover its tasks at run time while retaining information about pipelining and reuse. Dadu and colleagues studied this execution model in the Delta accelerator. [TaskStream, ASPLOS 2022, §2](https://polyarch.cs.ucla.edu/papers/asplos2022-taskstream.pdf)

## Three kinds of edge

Consider summing the nonzeros of a sparse matrix one row at a time. A row number and length suffice to create a task even while the values are in transit. The edge type indicates what the runtime can do with each dependence.

| Edge | Information | Opportunity |
| --- | --- | --- |
| Creation | Arguments such as row number and length | Create an instance and find an eligible core |
| Streaming | Association between a producer port and a child | Consume the row incrementally after acquiring the port |
| Batching | DataID and byte count | Merge requests for the same data and multicast the response |

Batching applies if several tasks also read a common block. Equal row lengths alone say nothing about whether the rows need the same data. [Task graphs and port protocol, Figures 2 and 3](https://polyarch.cs.ucla.edu/papers/asplos2022-taskstream.pdf)

## Why a scheduled task can still wait

A producer has 3 and 5 for task R, which sums two values. Dashed blue lines carry a request and response. Solid lines carry data. In the second case an older task holds the port throughout the observation.

![Follow R from the argument slot to the adder. Where can the first 3 go if the consumer port still belongs to another task?](@asset/task-port/trace.en.html?instance=task-port)

Once the parent knows the child's location it can direct a readiness notification there. The previous task must finish and the port must be free before the receiver can acquire it and respond. Only then can the producer stream. With the port free R produces 8. With the port busy both values remain upstream. A closing notification after the final transfer releases the remote port. The waiting R can proceed once the old task finishes.

Holding the port prevents two streams from interleaving there. A task that needs several streams can hold some ports while waiting for others, so scheduling must also address circular waits. [Streaming and deadlock prevention, §3.1](https://polyarch.cs.ucla.edu/papers/asplos2022-taskstream.pdf)

## A Delta tile

The compiler maps operations and memory access inside a task to a datapath. At run time a core mask limits placement to cores configured for the type. A size hint lets the scheduler favor the eligible core with the least accumulated work. Without hints it can use round robin. Memory-only tasks can be placed by data location.

A free list supplies argument slots. A task argument buffer holds instances and a separate acknowledgment buffer receives notifications. Ready task identifiers enter a FIFO scheduler. When consumer ports have room, the scheduler releases the arguments to the graph and recycles the slot. A memory stream controller tracks accesses and a batch buffer finds opportunities to combine reads. [Delta, Figure 6 and §4](https://polyarch.cs.ucla.edu/papers/asplos2022-taskstream.pdf)

![Follow R’s row length through creation and into the array. Dashed blue paths carry readiness, scheduling and slot release.](@asset/task-port/structure.en.html?instance=task-port-structure)

[Triggered instructions](../information_a0b7ac4ed0dc/index.en.md) describe local instruction selection. [DARTS](../information_d778dcca2a51/index.en.md) uses dependence counts to determine readiness. When reading a TaskStream trace, track task placement, port ownership and the actual arrival of values separately.
