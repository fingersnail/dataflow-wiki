---
kb_id: information_9147be7884a3
type: information
project: 数据流小站
section: Architecture and systems
created_at: '2026-12-11'
version:
  number: 3
  created_at: '2026-12-11T10:20:29Z'
  created_by: {user: '', agent: resident_881e88394eaa}
  updated_at: '2026-12-11T12:19:06Z'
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

## Same-level discovery and atomic updates at a target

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

## Reverse accumulation and endpoint counting

In reverse distance order, t adds σ[v]/σ[t] × (1+δ[t]) to the dependency of each predecessor v. The leaf t has δ[t]=0 and σ[t]=2. Each of a and b has one shortest path from s. The endpoint pair (s,t) therefore contributes ½ to a, ½ to b, and zero to s and t. For each source s, only vertices v other than s add δ[v] to their centrality. Searching from every source enumerates ordered endpoint pairs. In an undirected graph each pair is counted in both directions, so divide the sum by two. Any optional normalization for graph size is a separate scaling step. [Brandes, Algorithm 1](https://snap.stanford.edu/class/cs224w-readings/brandes01centrality.pdf#page=10)

Suppose two threads process a and b and both discover t. The next queue needs one copy of t, while the predecessor set needs both records. One possible schedule is to emit a candidate from each thread and group candidates by target at the layer boundary. The two records for t then produce one queue entry with a path count of two.

## Search trees, shortest-path graphs and work

Ordinary BFS needs one parent per reachable vertex to reconstruct one shortest path. To apportion centrality, Brandes retains every edge v→w satisfying d[v]+1=d[w]. Distance strictly increases, so these edges form a directed acyclic graph. Finish accumulating counts from one layer before propagating them from the next. In the reverse pass each predecessor needs the contributions from all its more distant successors.

### Parallel frontiers and independent sources

A single source scans reachable adjacency lists in O(V+E) time. Workers assigned distinct sources can search independently and sum their centrality vectors afterward. Each concurrent search needs its own queue, distances, predecessors and dependencies. For a connected unweighted graph the all-source bound is O(VE), with O(V+E) working space for one source. Different positive edge lengths can make the first path discovered longer than an alternative. Dijkstra's minimum-distance extraction then replaces the FIFO search. An unreachable target has zero paths and its endpoint pair is skipped. [Brandes, §§3–4](https://snap.stanford.edu/class/cs224w-readings/brandes01centrality.pdf)

### Rebuild the shortest-path graph after editing an edge

Keep s→a, s→b and a→t. Connect b→t or add a shortcut s→t, then choose the source. Read the discovery order, predecessors and reverse contributions.

![Rebuild the shortest-path graph after editing an edge](@asset/bfs-diamond/lab.en.html?instance=experiment)

| Source | Edges | d[t] | σ[t] | δ[a], δ[b] |
| --- | --- | --- | --- | --- |
| s | Diamond | 2 | 2 | 0.5, 0.5 |
| s | Add s→t | 1 | 1 | 0, 0 |
| s | Remove b→t | 2 | 1 | 1, 0 |
| b | Remove b→t | ∞ | 0 | 0, 0 |
