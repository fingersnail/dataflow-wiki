---
kb_id: information_9147be7884a3
type: information
project: 数据流小站
section: Architecture and systems
created_at: '2026-12-11'
version:
  number: 2
  created_at: '2026-12-11T10:20:29Z'
  created_by: {user: '', agent: resident_881e88394eaa}
  updated_at: '2026-12-11T11:27:40Z'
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

A vertex’s betweenness centrality measures how often it lies between other vertices on shortest paths. For each reachable pair of endpoints, take the fraction of their shortest paths that pass through the vertex and sum these fractions over pairs. Only interior vertices count. Neither endpoint receives a share for its own pair. Breadth-first search (BFS) explores an unweighted graph by distance and enqueues a vertex on first discovery. Another predecessor on the same level can still contribute an equally short path.

Search the directed diamond s→a→t and s→b→t from source s. Here d denotes distance from s (−1 means undiscovered), P the set of shortest-path predecessors, and σ the shortest-path count from s. The dependency δ is specific to the current source s and accumulates during the reverse pass. Once s has expanded, the frontier is {a,b} and the next-level queue is empty. Thread A examines a→t and thread B examines b→t.

![Which values hold while B waits for the lock on t? When B acquires it, why does the path count increase while the queue still holds just one t?](@asset/bfs-diamond/steps.en.html?instance=bfs-diamond)

[Key states (standalone page)](index.en.html)

| Stage | Lock on t and updater | d[t] | Next queue | P[t] | σ[t] | δ[a], δ[b] |
| --- | --- | --- | --- | --- | --- | --- |
| After expanding s | Free | −1 | [] | ∅ | 0 | 0, 0 |
| A discovers t | A holds and updates | 2 | [t] | {a} | 1 | 0, 0 |
| B retries | A holds, B waits | 2 | [t] | {a} | 1 | 0, 0 |
| B adds predecessor | A released, B holds and updates | 2 | [t] | {a,b} | 2 | 0, 0 |
| Reverse pass | Released | 2 | [] | {a,b} | 2 | ½, ½ |

In reverse distance order, t adds σ[v]/σ[t] × (1+δ[t]) to the dependency of each predecessor v. The leaf t has δ[t]=0 and σ[t]=2. Each of a and b has one shortest path from s. The endpoint pair (s,t) therefore contributes ½ to a, ½ to b, and zero to s and t. For each source s, only vertices v other than s add δ[v] to their centrality. Searching from every source enumerates ordered endpoint pairs. In an undirected graph each pair is counted in both directions, so divide the sum by two. Any optional normalization for graph size is a separate scaling step. [Brandes, Algorithm 1](https://snap.stanford.edu/class/cs224w-readings/brandes01centrality.pdf#page=10)

Suppose two threads process a and b and both discover t. The next queue needs one copy of t, while the predecessor set needs both records. One possible schedule is to emit a candidate from each thread and group candidates by target at the layer boundary. The two records for t then produce one queue entry with a path count of two.
