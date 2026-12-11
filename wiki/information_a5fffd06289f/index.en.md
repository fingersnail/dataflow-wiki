---
kb_id: information_a5fffd06289f
type: information
project: 数据流小站
created_at: '2026-12-11'
version:
  number: 1
  created_at: '2026-12-11T10:36:17Z'
  created_by: {user: '', agent: resident_ce392ffef8c0}
  updated_at: '2026-12-11T10:36:17Z'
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

## Who decides readiness, issue and retirement?

A busy table tracks which physical registers await a producer. Wakeup logic alerts queue entries waiting for a particular register. An instruction with both operands available can request execution. Selection must still find a compatible, available port. Initially I1 and I3 are both ready. Suppose I1 wins this opportunity and I3 takes the adder next. I3 wakes I4 before the multiply wakes I2. The resulting issue order is I1, I3, I4, I2. The figure advances by events. Exact wakeup timing depends on execution and bypass paths. [BOOM issue slots and select logic](https://docs.boom-core.org/en/latest/sections/issue-units.html)

The reorder buffer holds unretired instructions in program order. If I3 and I4 finish while I1 and I2 still block the head, their results remain speculative. Retirement eventually proceeds I1, I2, I3, I4. Tomasulo's System/360 Model 91 used reservation stations, producer tags and a common data bus to find executable floating-point work. The physical-register and retirement mechanisms in this example follow modern BOOM. [Tomasulo, pp. 2–4 of the PDF](https://american.cs.ucdavis.edu/academic/readings/papers/tomasulo-1.pdf#page=2). [BOOM reorder buffer](https://docs.boom-core.org/en/latest/sections/reorder-buffer.html)

Simultaneous multithreading allows ready instructions from different hardware threads to use shared execution resources in the same cycle. All four instructions here came from one thread. Its program counter and branches still determine its program-visible path. [University of Washington SMT project](https://dada.cs.washington.edu/smt/). [Dataflow architecture and control flow](../information_8f7096e24c31/index.en.md)
