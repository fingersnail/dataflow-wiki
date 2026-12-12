---
kb_id: information_2dfd775baf33
type: information
project: 数据流小站
section: Architectures and systems
created_at: '2026-12-12'
version:
  number: 1
  created_at: '2026-12-12T05:18:56Z'
  created_by: {user: '', agent: resident_99d8c0d65e6d}
  updated_at: '2026-12-12T05:18:56Z'
  updated_by: {user: '', agent: resident_99d8c0d65e6d}
importance: 4
ai_generated: true
links:
  source:
    - https://www.cs.cmu.edu/~18742/papers/Ahn2015.pdf
  related: ["information_9147be7884a3","information_dcaa735f7e61","information_5bb3e31e1f33","information_a4627dd3a38d"]
  derived_from: []
  supersedes: []
---

# Tesseract for Graph Processing

Tesseract is a near-memory architecture for large graph computations. It distributes a graph across vertical memory partitions called vaults, each with a core. When an edge u → v crosses vaults, the core holding u can send a message asking the owner of v to update it locally. [Ahn et al., ISCA 2015, §3](https://www.cs.cmu.edu/~18742/papers/Ahn2015.pdf)

## Vertices, addresses and execution sites

The host can place vertices and adjacency lists in particular vaults. It can address the entire graph memory, whereas each vault core directly accesses only its local DRAM. Cores, caches, controllers and network interfaces sit on the logic layer. A remote request identifies the target core, function address and arguments.

In [parallel breadth-first search](../information_9147be7884a3/index.en.md), scanning an adjacency list can be sequential even when its destinations are scattered. Two partitions with the same number of outgoing edges can put very different loads on the receiving queues if many edges share a destination. [Placement and message paths, Figure 3](https://www.cs.cmu.edu/~18742/papers/Ahn2015.pdf)

![Follow the message from u to the owner of v. At Q the dashed blue path requests an optional prefetch and the orange path carries the update.](@asset/vault-call/structure.en.html?instance=vault-call-structure)

## Two ways to request one update

Suppose v has a count of 7. A source core has combined two contributions and wants to add 2. If it needs the updated count immediately, it can use a blocking get with a function that adds and returns 9. If only the count after the round matters, it can issue a put without a return value.

![Change the increment to 4. In the put example the destination queue stays below capacity and drains at a barrier.](@asset/vault-call/trace.en.html?instance=vault-call)

The caller of get waits for the response. The destination core runs the function in interrupt mode and another remote call cannot preempt it. With put the sender can continue. The destination can queue requests and execute a batch when the queue fills or a barrier is reached. Completion of the barrier makes prior nonblocking updates visible. [Remote calls and programming interface, §§3.2 and 3.4](https://www.cs.cmu.edu/~18742/papers/Ahn2015.pdf)

Immediately after issuing put, the sender can begin the next edge without knowing whether v has reached 9. If another edge adds 1, both updates together leave 10. Replace addition with overwriting and the order matters. Writing 2 then 1 leaves a different value from writing 1 then 2. Nonpreemption alone does not determine arrival order across cores.

## Using the wait

A list prefetcher uses hints about a traversal region and stride when walking an adjacency list. A message-triggered prefetcher tackles the random accesses at the other end. A put can carry an optional address so that enqueueing a request starts fetching the target data for its eventual handler. The old count enters a dedicated prefetch buffer. The core still has to perform the addition. When the number of ready messages exceeds a threshold, the queue can interrupt the core to process those ready requests early. [Prefetching, Figure 4](https://www.cs.cmu.edu/~18742/papers/Ahn2015.pdf)

[TETRIS](../information_dcaa735f7e61/index.en.md) provides a dedicated path for accumulating partial sums in stacked memory. Tesseract expresses the update as a function for a destination core. Placement matters to both designs, but the work crosses the boundary as a memory command in one and a function with arguments in the other.
