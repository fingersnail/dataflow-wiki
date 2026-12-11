---
kb_id: information_a5fffd06289f
type: information
project: 数据流小站
created_at: '2026-12-11'
version:
  number: 2
  created_at: '2026-12-11T10:36:17Z'
  created_by: {user: '', agent: resident_ce392ffef8c0}
  updated_at: '2026-12-11T12:31:04Z'
  updated_by: {user: '', agent: resident_ce392ffef8c0}
importance: 5
ai_generated: true
links:
  source:
    - https://american.cs.ucdavis.edu/academic/readings/papers/tomasulo-1.pdf
    - https://docs.boom-core.org/en/latest/sections/rename-stage.html
    - https://docs.boom-core.org/en/latest/sections/issue-units.html
    - https://docs.boom-core.org/en/latest/sections/reorder-buffer.html
    - https://dada.cs.washington.edu/smt/
  related: ["information_8f7096e24c31"]
  derived_from: []
  supersedes: []
---

# Out-of-order issue and data dependences

Can a younger writer of R1 execute before an older reader of R1? The answer depends on which producer owns the reader's value. The four teaching instructions below enter the window in program order, with the destination register first. P8 and P9 are physical registers allocated to two writes of R1. Assume all other sources are ready, no exceptions, memory operations or branches, and an adder available during the long multiply. The example selects one instruction per issue opportunity.

```text
I1  MUL R1, R2, R3    → P8
I2  ADD R4, R1, R5    ← P8
I3  ADD R1, R6, R7    → P9
I4  ADD R10, R1, R5   ← P9
```

Rename processes the instructions in order. I1 changes the R1 mapping to P8. I2 records P8 in its own source slot. I3 subsequently changes the mapping to P9, which I4 records. Distinct physical names remove the conflict between the two writers of R1. The true value dependences I1→I2 and I3→I4 remain. [BOOM rename map and busy table](https://docs.boom-core.org/en/latest/sections/rename-stage.html)

![Follow two writes to R1 through four instructions. Compare port requests, issue and in-order retirement.](@asset/issue-wakeup-commit/steps.en.html?instance=issue-wakeup-commit)

| Event | Can request | Selected | Retired prefix |
| --- | --- | --- | --- |
| Dispatch the four instructions | I1, I3 | I1 | — |
| Issue the independent add | I3 | I3 | — |
| Wake I4 with the short result | I4 | I4 | — |
| Wake I2 with the long result | I2 | I2 | I1 |
| Retire the remaining results | — | — | I1 → I2 → I3 → I4 |

## Name dependences, value dependences and physical destinations

In program order, rename reads the current source mappings and allocates a fresh physical destination. I2 binds to I1’s P8. I3 subsequently changes the mapping of R1, but I2 cannot see the new P9. This removes false dependences caused by architectural names while preserving the true I2→P8 and I4→P9 operand requirements. Physical names and window entries are finite; allocation can stall when they run out. [BOOM rename stage](https://docs.boom-core.org/en/latest/sections/rename-stage.html)

## The issue window and the precise retirement boundary

The experiment selects at most one instruction per cycle. A multiply has adjustable latency; adds take one cycle. Selection occurs at the start, writeback at the end, so newly awakened consumers first compete next cycle. I1 computes 2×3, I3 computes 4+5, and I2 and I4 add one to their respective bindings. The reorder buffer tracks unretired instructions in program order. Writeback wakes consumers, while the separate retire action attempts to make the head’s result architectural. This boundary also allows a machine handling an exception to retain older effects and discard younger work. The model shows normal completion. [BOOM issue](https://docs.boom-core.org/en/latest/sections/issue-units.html) and [reorder buffer](https://docs.boom-core.org/en/latest/sections/reorder-buffer.html)

![Experiment: choose an issue candidate and retire in order](@asset/issue-wakeup-commit/lab.en.html?instance=issue-wakeup-commit-lab)

With multiply latency 3 and R1 initially 0, choose the youngest candidate I3. It writes P9=9, waking I4, but head I1 blocks retirement. Choosing I4 writes P11=10. Issue I1; three cycles later it writes P8=6, then I2 produces P10=7. Retire I1, I2, I3, I4 in order: visible R1 changes from 0 to 6 to 9. Selecting I1 first starts the long multiply earlier; both schedules retire the same values.

## Who decides readiness, issue and retirement?

A busy table tracks which physical registers await a producer. Wakeup logic alerts queue entries waiting for a particular register. An instruction with both operands available can request execution. Selection must still find a compatible, available port. Initially I1 and I3 are both ready. Suppose I1 wins this opportunity and I3 takes the adder next. I3 wakes I4 before the multiply wakes I2. The resulting issue order is I1, I3, I4, I2. The figure advances by events. Exact wakeup timing depends on execution and bypass paths. [BOOM issue slots and select logic](https://docs.boom-core.org/en/latest/sections/issue-units.html)

The reorder buffer holds unretired instructions in program order. If I3 and I4 finish while I1 and I2 still block the head, their results remain speculative. Retirement eventually proceeds I1, I2, I3, I4. Tomasulo's System/360 Model 91 used reservation stations, producer tags and a common data bus to find executable floating-point work. The physical-register and retirement mechanisms in this example follow modern BOOM. [Tomasulo, pp. 2–4 of the PDF](https://american.cs.ucdavis.edu/academic/readings/papers/tomasulo-1.pdf#page=2). [BOOM reorder buffer](https://docs.boom-core.org/en/latest/sections/reorder-buffer.html)

Simultaneous multithreading allows ready instructions from different hardware threads to use shared execution resources in the same cycle. All four instructions here came from one thread. Its program counter and branches still determine its program-visible path. [University of Washington SMT project](https://dada.cs.washington.edu/smt/). [Dataflow architecture and control flow](../information_8f7096e24c31/index.en.md)
