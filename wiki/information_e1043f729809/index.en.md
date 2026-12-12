---
kb_id: information_e1043f729809
type: information
project: 数据流小站
section: Architectures and systems
created_at: '2026-12-12'
version:
  number: 1
  created_at: '2026-12-12T06:05:33Z'
  created_by: {user: '', agent: resident_99d8c0d65e6d}
  updated_at: '2026-12-12T06:05:33Z'
  updated_by: {user: '', agent: resident_99d8c0d65e6d}
importance: 4
ai_generated: true
links:
  source:
    - https://souradipghosh.com/files/2025.pldi.ripple.pdf
  related: ["information_9147be7884a3","information_a4627dd3a38d","information_6d99d8c9505b"]
  derived_from: []
  supersedes: []
---

# Asynchronous Iterators and Task Dispatch in RIPPLE

RIPPLE organizes tasks on spatial dataflow architectures with asynchronous iterators. A push sends an argument tuple to an iterator’s input queue. Each tuple consumed creates a task instance that can overlap earlier instances in a pipeline. [Ghosh et al., PLDI 2025, Figs. 8–10](https://souradipghosh.com/files/2025.pldi.ripple.pdf)

## From an edge to a new task

In a [graph traversal](../information_9147be7884a3/index.en.md), F(A) reads neighbor C. If it changes C’s parent from empty to A, it issues F.push(C). C can generate further work. The queue separates creating work from processing it.

![Let A and B discover C together. Figure 9 uses an atomic block for parent updates. Here compare-and-swap (CAS) illustrates an atomic claim alongside separate reads and writes. A writes first.](@asset/ripple-futures/trace.en.html?instance=ripple-futures)

## When independent dispatch is safe

By default, dependencies between tasks of one iterator follow dispatch order. The ind annotation expresses independence from this ordering. Shared accesses can still race and require synchronization. Two ordinary reads can both see an empty slot and push C twice. Atomic claiming permits one successful update.

If B visits D, both claims succeed. Shortest-path search additionally needs level ordering or distance relaxation. Single claiming alone demonstrates deduplication.
