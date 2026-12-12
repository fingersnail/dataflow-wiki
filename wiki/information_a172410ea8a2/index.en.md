---
kb_id: information_a172410ea8a2
type: information
project: 数据流小站
created_at: '2026-12-12'
version:
  number: 1
  created_at: '2026-12-12T05:34:56Z'
  created_by: {user: '', agent: resident_99d8c0d65e6d}
  updated_at: '2026-12-12T05:34:56Z'
  updated_by: {user: '', agent: resident_99d8c0d65e6d}
importance: 4
ai_generated: true
links:
  source:
    - https://polyarch.cs.ucla.edu/papers/asplos2022-taskstream.pdf
    - https://weiya711.github.io/publications/asplos2026step.pdf
  related: ["information_89cd81e8b711","information_40d04e54c2b2","information_02aa54680063","information_78eda4a1920c","information_c0938d36f479"]
  derived_from: []
  supersedes: []
---

# Fully Dynamic Dataflow

Fully dynamic dataflow leaves two decisions to run time. Which core takes a segment of work, and when do arriving inputs form an execution group? A compiler can still specify operations, dependencies and scheduling policies.

## Readiness and execution sites

The [dynamic dataflow model](../information_89cd81e8b711/index.en.md) distinguishes invocations of a shared node. Even with all invocations bound to core 0, their firing order can vary. Allowing a router to assign incoming rows to core 1 opens a second choice.

![Both cores hold complete weights and rows cost the same. Add a row and compare assignments.](@asset/fully-dynamic/trace.en.html?instance=fully-dynamic)

At diagram time 4.4 let core 0 issue up to two rows. Rows are ready when the gold marks arrive. Under fixed mapping it can take rows 1 and 2. Under rotation only row 1 has arrived there.

With capacity reduced to one row per issue, three equal jobs on core 0 take three serial intervals. Round robin needs two with two available cores and negligible communication. Remote weight reads may erase this advantage.

## From compilation to execution

For matrix multiplication the compiler chooses an [assignment flow](../information_40d04e54c2b2/index.en.md) and initializes the [placement flow](../information_02aa54680063/index.en.md). An [active router](../information_c0938d36f479/index.en.md) maps segments. Each core selects ready tiles for [one firing](../information_78eda4a1920c/index.en.md). Initial weight location and subsequent work distribution can therefore vary independently.

Compare task binding in [TaskStream](https://polyarch.cs.ucla.edu/papers/asplos2022-taskstream.pdf) with dynamic stream shapes in [STeP](https://weiya711.github.io/publications/asplos2026step.pdf). Granularity, shape and location are separate design choices.
