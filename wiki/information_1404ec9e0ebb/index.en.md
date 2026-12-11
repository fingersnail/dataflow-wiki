---
kb_id: information_1404ec9e0ebb
type: information
project: 数据流小站
section: Architectures and systems
created_at: 2026-12-11
version:
  number: 4
  created_at: "2026-12-11T10:21:18.060Z"
  created_by: {user: "", agent: resident_a815cef8055c}
  updated_at: "2026-12-11T11:35:55Z"
  updated_by: {user: "", agent: resident_a815cef8055c}
importance: 5
ai_generated: true
links:
  source:
    - https://uhra.herts.ac.uk/id/eprint/18868/1/McGuiness_MRes_thesis_v6.pdf#page=12
    - https://www.eecis.udel.edu/~pollock/vita-2013.pdf
  related: ["information_8f7096e24c31"]
  derived_from: []
  supersedes: []
---

# CARE, the Compiler Aided Reorder Engine

The Compiler Aided Reorder Engine (CARE) uses small groups of instructions called strands. Consider a group that needs the result of a load: a long memory wait can leave the rest of the machine free to run an independent group. The example below shows which work depends on the load. [McGuiness, introduction](https://uhra.herts.ac.uk/id/eprint/18868/1/McGuiness_MRes_thesis_v6.pdf#page=12)

## What does the compiler already know?

Suppose memory holds x=5 and register input u=3 is ready. A loads x, C uses the loaded value to compute 2×x, and B independently computes u+1. The compiler places them in three strands and records A→C. Once A issues its load, B can issue at any time. C must wait for the load to return. Assume the control and memory prerequisites are satisfied and execution resources are available.

Both paths in the figure and table begin at the common start. Compare the two rows labelled “A returns x” to see whether B has already run. Then follow either path to the join. The compile-time dependence stays the same throughout.

![Which strands can issue when the load returns x=5? Choose whether the load returns before or after B runs.](@asset/care-strand-window/trace.en.html?instance=care-strand-window)

| Event | Fixed compile-time dependence | Strands eligible to issue now | Known values and completed results |
| --- | --- | --- | --- |
| Common start · A has issued its load | A → C · B independent | B | u=3 |
| Early ① · A returns x | A → C · B independent | B, C | u=3 · x=5 |
| Early ② · execute C | A → C · B independent | B | u=3 · x=5 · C=10 |
| Late ① · execute B first | A → C · B independent | — | u=3 · B=4 |
| Late ② · A returns x | A → C · B independent | C | u=3 · x=5 · B=4 |
| Join · execute the remaining strand | A → C · B independent | — | u=3 · x=5 · B=4 · C=10 |

## Why can the order change?

C reads a value that A produces. Running B early leaves that value unchanged. If B instead wrote to the location read by A, the relation between the store and the load would need to be checked too. The values 4 and 10 are the two calculated results in this example. [CARE and strands](https://uhra.herts.ac.uk/id/eprint/18868/1/McGuiness_MRes_thesis_v6.pdf#page=12)
