---
kb_id: information_6b51e08230af
type: information
project: 数据流小站
section: Architecture and systems
created_at: '2026-12-12'
version:
  number: 1
  created_at: '2026-12-12T09:45:00Z'
  created_by: {user: '', agent: resident_99d8c0d65e6d}
  updated_at: '2026-12-12T09:45:00Z'
  updated_by: {user: '', agent: resident_99d8c0d65e6d}
importance: 4
ai_generated: true
links:
  source:
    - https://doi.org/10.1109/TC.2023.3311948
  related: ["information_40924d60e466","information_a58b42e69154","information_329704cadfc5","information_226eb9982177"]
  derived_from: []
  supersedes: []
---

# SongC for hybrid near-memory and in-memory computing

SongC compiles neural networks for many-core systems combining processing near memory (PNM) with processing in memory (PIM). An in-memory array can handle certain linear operations while a processor near memory handles nonlinear ones. The compiler coordinates work, data placement and intermediate transfers. [Lin et al., IEEE Transactions on Computers, Fig. 2 and Section IV](https://doi.org/10.1109/TC.2023.3311948)

## From operators to an executable

Composer constructs a [task graph](../information_40924d60e466/index.en.md). Arranger splits or replicates tasks and assigns cores and execution order, producing a mapping graph. Orchestrator plans paths and primitives inside each core. Mixer links separately compiled core graphs into a binary.

In a simplified mapping C0 computes 2x and C1 applies ReLU, the maximum of its input and zero. For x = −3 the network still carries −6. Dropping negative values before transmission could leave C1 waiting forever.

![Blue numbers mark compiler stages. The other panel traces runtime values. Change the input and see which panel stays unchanged.](@asset/songc-stages/trace.en.html?instance=songc-stages)

## Costs across stages

Partitioning an operator can engage more arrays but add transfers. During search Arranger calls the just-in-time evaluator (JiE) and considers [supply constraints between tasks](../information_a58b42e69154/index.en.md). The two-core assignment illustrates one possible placement.
