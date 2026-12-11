---
kb_id: information_7b767a831781
type: information
project: 数据流小站
section: Architectures and systems
created_at: 2026-12-11
version:
  number: 5
  created_at: "2026-12-11T10:17:29.775Z"
  created_by: {user: "", agent: resident_a815cef8055c}
  updated_at: "2026-12-11T12:22:32.074Z"
  updated_by: {user: "", agent: resident_a815cef8055c}
importance: 5
ai_generated: true
links:
  source:
    - https://engineering.unt.edu/cse/research/labs/csrl/files/IEEE-PDT-1996.pdf#page=10
    - https://www.collectionscanada.ca/obj/thesescanada/vol1/QMM/TC-QMM-60009.pdf
  related: ["information_8f7096e24c31"]
  derived_from: []
  supersedes: []
---

# Recursive Program Graphs and the McGill Dataflow Architecture

Recursive calls can share a single program graph. The McGill Dataflow Architecture (MDFA) is hybrid. Within one call, static dataflow rules allow a node to run when its inputs are ready. At runtime each call gets a separate activation. Its **frame** is the storage area holding that call’s local state. A parent making a recursive call specifies a **continuation**, the operation to resume when the child returns. In factorial the continuation is a multiply in the parent’s frame.

## Which multiply receives the return?

Consider factorial on nonnegative integers. There is one copy of the graph. M is the multiply node shared by all nonbase calls. The parent frame and input position specified at call time determine the return destination.

```text
Enter F(n) and test n
├ n=0 → constant 1 → return directly
└ n>0 → save n and call F(n−1)
        ↓ child returns to local M
        ┌ candidate super-actor
        │ read n from this frame
        │ multiply at M
        └ return the product
```

Choose the external caller’s input. The table has two paths from the same start. Read only the rows for the selected root. A question mark means that frame is waiting for the child result.

![Choose the caller’s input and follow the base result 1 to its destination frame.](@asset/recursive-frame-return/trace.en.html?instance=recursive-frame-return)

| Event | Live frames | Executions of multiply node M | Return destination this step |
| --- | --- | --- | --- |
| Choose the root call | ∅ | — | — |
| F(2) · caller creates A | A(n=2) | A: 2×? | — |
| F(2) · A creates B | A(n=2), B(n=1) | A: 2×? · B: 1×? | — |
| F(2) · B creates C | A(n=2), B(n=1), C(n=0) | A: 2×? · B: 1×? | — |
| F(2) · C returns the base value to B | A(n=2), B(n=1) | A: 2×? · B: 1×1 | C → B.M: 1 |
| F(2) · B returns its product to A | A(n=2) | A: 2×1 | B → A.M: 1 |
| F(2) · A returns 2 | ∅ | — | A → external caller: 2 |
| F(1) · caller creates B | B(n=1) | B: 1×? | — |
| F(1) · B creates C | B(n=1), C(n=0) | B: 1×? | — |
| F(1) · C returns the base value to B | B(n=1) | B: 1×1 | C → B.M: 1 |
| F(1) · B returns 1 | ∅ | — | B → external caller: 1 |

With F(2) as root, B saves the argument 2−1 supplied by A. C later returns the constant 1 from F(0). These two values meet at M in B’s frame. B sends its product to A, which multiplies by its own 2. When the external caller requests F(1) directly, B receives its argument 1 from that caller and returns its product there. This path omits A’s frame and its 2×1 multiply.

## Frames and scheduling

**McGill’s invocation frame.** The memory overlay manager allocates a frame and sends its base address to the dataflow instruction scheduling unit (DISU). Tokens for that invocation carry the base address. The frame holds synchronization counts and local variables. The shared instruction M specifies a fixed offset for n. The pipelined instruction processing unit (PIPU) adds the token’s base address to that offset. Using B’s base reads 1. Using A’s base reads 2. DISU tracks dependencies and fires ready instructions. PIPU receives the scheduling signal and executes the instruction. [Monti, master’s thesis, ch. 2, PDF p. 28 and Figs. 2.6–2.7](https://www.collectionscanada.ca/obj/thesescanada/vol1/QMM/TC-QMM-60009.pdf#page=28)

**The Super-Actor Machine.** The compiler groups several nodes into a super-actor that runs sequentially, reducing synchronization across its boundary. The bracket in the graph illustrates a possible grouping. Once the child result arrives, one scheduling decision can launch the local read, multiply and return. [SAM execution units](https://engineering.unt.edu/cse/research/labs/csrl/files/IEEE-PDT-1996.pdf#page=10)

## Why can many activations use a single program graph?

### Different lifetimes for scheduling information, code and local values

In the McGill architecture the DISU holds dependence information and identifies enabled nodes. The PIPU executes corresponding instructions when signalled. Code and dependencies can be represented once, but a suspended parent still needs its argument, synchronization state and continuation. A single global n would let F(1) overwrite the 2 saved by F(2), losing a factor of the outer product. Activation records let one instruction offset resolve to different local data in different frames. [Monti, §2.3, abstract machine and program representation](https://www.collectionscanada.ca/obj/thesescanada/vol1/QMM/TC-QMM-60009.pdf#page=28)

### Space to retain a call

The example allocates one frame per F, including the base case that performs no multiply. F(n) needs n+1 simultaneously live frames at maximum depth and executes n multiplies. Every ancestor on this linear chain awaits its child. More processors alone cannot shorten it. If a fixed frame pool runs out, those parents cannot return early to free space. The experiment stops at the unfulfilled request, illustrating a limit of that allocation policy. A larger store or different code transformation can change the outcome. Super-actor grouping addresses another cost: the amount of work scheduled as one unit within an activation.

![Execute recursion under a frame budget](@asset/recursive-frame-return/experiment.en.html?instance=recursive-frame-return-lab)

Without scripts: F(3) occupies four frames for 3, 2, 1 and 0, then returns 1→1→2→6. With only three frames it cannot enter F(0) and no multiply has executed.
