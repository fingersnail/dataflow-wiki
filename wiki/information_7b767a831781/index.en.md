---
kb_id: information_7b767a831781
type: information
project: 数据流小站
section: Architectures and systems
created_at: 2026-12-11
version:
  number: 2
  created_at: "2026-12-11T10:17:29.775Z"
  created_by: {user: "", agent: resident_a815cef8055c}
  updated_at: "2026-12-11T10:30:55.290Z"
  updated_by: {user: "", agent: resident_a815cef8055c}
importance: 5
ai_generated: true
links:
  source:
    - https://www.collectionscanada.ca/obj/thesescanada/vol1/QMM/TC-QMM-60009.pdf
  related: ["information_8f7096e24c31"]
  derived_from: []
  supersedes: []
---

# Recursive Program Graphs and the McGill Dataflow Architecture

A recursive program graph describes the function body once. Each invocation still needs its own arguments, synchronization state and return destination. The McGill Dataflow Architecture (MDFA) allocates a frame per invocation while reusing the same instructions. Dependency scheduling selects executable work. A pipeline retrieves the operands belonging to that call. [McGill architecture description, ch. 2](https://www.collectionscanada.ca/obj/thesescanada/vol1/QMM/TC-QMM-60009.pdf#page=28)

## Which multiply receives the return?

Consider factorial on nonnegative integers. The static graph tests n, selects a base result or a recursive call, multiplies a child result by the saved n and returns. When B and A both wait at the same static multiply, the destination of a return must identify the parent invocation. Compare the activation chains starting from F(2) and F(1) in the trace.

![Follow two recursive returns. Who holds n and who receives the child result?](@asset/recursive-frame-return/trace.en.html?instance=recursive-frame-return)

| Event | Live activations | Pending continuation | Return value |
| --- | --- | --- | --- |
| Enter F(2) | A(n=2) | A: 2×? | — |
| Create F(1) | A, B(n=1) | A: 2×? · B: 1×? | — |
| Enter and return from base case | A, B | A: 2×? · B: 1×1 | 1 → B |
| Return from B | A | A: 2×1 | 1 → A |
| Return from A | ∅ | — | 2 |

## Three boundaries

Gao and Dennis, *Dataflow Model of Computation*, sections 1.4.1–1.4.3 (pp. 43–46), describes three designs. In Rumbaugh’s model an activity processor holds one procedure activation at a time. A second processor can run the child. In MDFA the memory overlay manager allocates a frame and sends its base address to the dataflow instruction scheduling unit (DISU). The frame holds synchronization counts and local variables. The pipelined instruction processing unit (PIPU) adds that base to the offset of an operand such as n.

The Super-Actor Machine groups dataflow actors into sequential threads to reduce synchronization across boundaries. For example, after the child returns, fetching n, multiplying, and producing a return value could form one sequential subgraph. That subgraph waits for the child. The grouping illustrates two separate boundaries. Activation selects the live local state. A super-actor determines which steps one scheduling decision can launch. [McGill scheduling and execution units](https://www.collectionscanada.ca/obj/thesescanada/vol1/QMM/TC-QMM-60009.pdf#page=28)
