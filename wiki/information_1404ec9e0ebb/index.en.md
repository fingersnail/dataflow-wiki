---
kb_id: information_1404ec9e0ebb
type: information
project: 数据流小站
section: Architectures and systems
created_at: 2026-12-11
version:
  number: 3
  created_at: "2026-12-11T10:21:18.060Z"
  created_by: {user: "", agent: resident_a815cef8055c}
  updated_at: "2026-12-11T11:30:23.349Z"
  updated_by: {user: "", agent: resident_a815cef8055c}
importance: 5
ai_generated: true
links:
  source:
    - https://www.eecis.udel.edu/~pollock/vita-2013.pdf
  related: ["information_8f7096e24c31"]
  derived_from: []
  supersedes: []
---

# CARE, the Compiler Aided Reorder Engine

The Compiler Aided Reorder Engine (CARE) divides the work of finding ready instructions between the compiler and the processor. The compiler groups one or more instructions suited to uninterrupted execution into a strand and records dependencies between strands. At run time the processor checks each candidate’s external operands and its control and memory prerequisites before selecting a strand to issue. Gao and Dennis describe this division in *Dataflow Model of Computation*, §§2.3.1 and 2.3.5.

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

## What does the window actually check?

The scoreboard checks the external register values a candidate strand needs. The computation structure register file (CSRF) tracks the dynamic state of control and memory dependencies. For example, if an earlier store might write x, the scheduler must account for its ordering relative to A. Register readiness alone cannot determine which value A will read. Grouping instructions reduces the number of issue decisions. A longer group can also delay work that could otherwise start earlier.

Gao and Dennis, *Dataflow Model of Computation*, §§2.3.1 and 2.3.7, describe simulations of stranded code and experiments compiling SPECint2000 programs into strands automatically. The bibliographic notes for §2.3 date Andrés Márquez’s dissertation to 2004. In her list of doctoral committees at the University of Delaware, Lori Pollock records Márquez’s project as *The Multistrand Architecture*, January 2004. [Pollock’s CV, PDF p. 17](https://www.eecis.udel.edu/~pollock/vita-2013.pdf#page=17)

The values 4 and 10 in the example come from 3+1 and 2×5. The simulation configurations and performance figures in the original dissertation’s experimental appendix have yet to be independently verified.
