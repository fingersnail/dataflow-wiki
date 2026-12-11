---
kb_id: information_1404ec9e0ebb
type: information
project: 数据流小站
section: Architectures and systems
created_at: 2026-12-11
version:
  number: 1
  created_at: "2026-12-11T10:21:18.060Z"
  created_by: {user: "", agent: resident_a815cef8055c}
  updated_at: "2026-12-11T10:21:18.060Z"
  updated_by: {user: "", agent: resident_a815cef8055c}
importance: 5
ai_generated: true
links:
  source:
    - https://www.capsl.udel.edu/~ggao/gao-cv-march-2014.pdf
  related: ["information_8f7096e24c31"]
  derived_from: []
  supersedes: []
---

# CARE, the Compiler Aided Reorder Engine

CARE investigates how to reduce the work of finding ready instructions in an out-of-order scheduling window. The compiler groups one or more instructions suited to uninterrupted execution into a strand and describes the required order among strands. Hardware then tests the candidate strands’ external operands and control and memory prerequisites before issuing a group. The primer describes this division in 

## What does the compiler already know?

A loads x, C uses it to compute 2x, and independent B calculates u+1. A load may take a long time, so A and C occupy different strands. Only A→C constrains this partial order. Code alone cannot decide whether B or C will finish first. Eligibility in the figure assumes execution resources are available.

![Vary load completion and inspect which strand can issue.](@asset/care-strand-window/trace.en.html?instance=care-strand-window)

| Event | Compiler’s prerequisites | Eligible at run time | Available values |
| --- | --- | --- | --- |
| Issue the load | A: load x · B: u+1 · C: 2x | B | u=3 |
| Load returns first | C ← A | B, C | x=5 |
| Issue B first | C ← A | — | B=4 |
| Complete remaining strands | C ← A | — | B=4 · C=10 |

## What does the window actually check?

The scoreboard tests the external register values required by a candidate strand. The computation structure register file (CSRF) tracks dynamic control and memory precedence. For example, moving a possibly aliasing store ahead of A can change the value read even without a register dependence. Grouping reduces the number of instructions that need separate issue decisions, but a longer strand may hold back work that could otherwise start early.

The primer (
