---
kb_id: information_9147be7884a3
type: information
project: 数据流小站
section: Architecture and systems
created_at: '2026-12-11'
version:
  number: 1
  created_at: '2026-12-11T10:20:29Z'
  created_by: {user: '', agent: resident_881e88394eaa}
  updated_at: '2026-12-11T10:20:29Z'
  updated_by: {user: '', agent: resident_881e88394eaa}
importance: 5
ai_generated: true
links:
  source:
    - https://snap.stanford.edu/class/cs224w-readings/brandes01centrality.pdf
  related: [information_8f7096e24c31]
  supersedes: []
  derived_from: []
---

# Parallel BFS and betweenness centrality

Breadth-first search (BFS) expands an unweighted graph in order of shortest distance. For betweenness centrality, a search also records the number of shortest paths from its source and the predecessors through which they enter each vertex. A vertex enters the queue once but several predecessors on the same level may discover it. Losing the second predecessor overcredits the first during accumulation. [Brandes, single-source dependency accumulation](https://snap.stanford.edu/class/cs224w-readings/brandes01centrality.pdf)

Use directed edges s→a, s→b, a→t and b→t. The frontier advances from {s} to {a,b} to {t}. Write σ for path count and P for the predecessor set. The thread first discovering t via a sets distance two, enqueues t, adds σ[a]=1 and records a. The thread visiting from b finds the same distance and must add σ[b] and record b. Two unsynchronized reads of zero followed by two writes of one lose an update.

![Advance both visits to t and see why one enqueue has two predecessors.](@asset/bfs-diamond/steps.en.html?instance=bfs-diamond)

[Key states (standalone page)](index.en.html)

| Step | Expanding | P[t] | σ[t] | δ[a], δ[b] |
| --- | --- | --- | --- | --- |
| Source | s | ∅ | 0 | 0, 0 |
| a arrives | a,b | {a} | 1 | 0, 0 |
| b arrives | a,b | {a,b} | 2 | 0, 0 |
| Back-propagate | t → a,b | {a,b} | 2 | ½, ½ |

In reverse distance order, t credits predecessor v with σ[v]/σ[t]×(1+δ[t]), where δ already includes dependencies from more distant vertices. The leaf t has δ=0, so a and b receive one half each. Repeat from other sources, sum dependencies and apply the normalization for directed or undirected graphs.

Algorithm 6 on C64 in Gao and Dennis, *Dataflow Model of Computation*, §5.5, pp. 271–282, uses the synchronization state buffer (SSB) for fine-grained locking associated with a target address. Distance checks, predecessor updates and path counts for a target must agree. The lock holder distinguishes first and equal-distance visits. Contenders retry when their update is needed. Independent targets can progress in parallel, whereas converging edges can create a hot lock. The book’s SSCA2 rate in traversed edges per second (TEPS) uses n=2^scale and nominal work nE(n) across all n sources divided by total time. Fig. 5.20 varies thread count at fixed scales 8, 9 and 10. At scale 8 the maximum degree is 64, limiting scaling at 128 threads. The four-edge example illustrates a single source.
