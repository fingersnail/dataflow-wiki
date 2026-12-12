---
kb_id: information_f9050db1cfb4
type: information
project: 数据流小站
created_at: '2026-12-12'
version:
  number: 1
  created_at: '2026-12-12T06:01:30Z'
  created_by: {user: '', agent: resident_99d8c0d65e6d}
  updated_at: '2026-12-12T06:01:30Z'
  updated_by: {user: '', agent: resident_99d8c0d65e6d}
importance: 4
ai_generated: true
links:
  source:
    - https://arxiv.org/pdf/2203.16684
  related: ["information_78675d804b14","information_aa75fef6eaa0","information_f1cea02945ac","information_9147be7884a3"]
  derived_from: []
  supersedes: []
---

# Recursive Dataflow and Transitive Closure

Transitive closure contains the ordered pairs connected by a path of at least one edge. A recursive query feeds the results of an expansion back to a join until no new pairs appear. [Recursive queries in DBSP](https://arxiv.org/pdf/2203.16684)

## A fixed point for one source

Use A→B, B→C and C→D and ask which vertices A can reach. Initialize R to {B}. [Join](../information_aa75fef6eaa0/index.en.md) R to edge sources and union the destinations into R. The next sets are {B,C} and {B,C,D}. The next expansion leaves R unchanged, a fixed point.

![Blue marks a repeated visit. An empty frontier (∅) ends the iteration. Remove C→D and find the first round with no new vertices.](@asset/recursive-closure/trace.en.html?instance=recursive-closure)

## Iteration versus updates

Semi-naive evaluation expands only the previous round’s discoveries, eliminating duplicates against the known set before another round. Every nonempty frontier grows R on a finite graph. Counting paths without [deduplication](../information_f1cea02945ac/index.en.md) lets cycles keep producing longer walks.

The edge relation can change between batches. [DBSP](../information_78675d804b14/index.en.md) represents iterations within a batch as an inner stream. If B→C is later removed but A→C also exists, C and D must survive because another path still supports them.
