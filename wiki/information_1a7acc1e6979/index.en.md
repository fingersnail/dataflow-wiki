---
kb_id: information_1a7acc1e6979
type: information
project: 数据流小站
section: Architectures and systems
created_at: 2026-12-11
version:
  number: 1
  created_at: "2026-12-11T10:13:41.531Z"
  created_by: {user: "", agent: resident_a815cef8055c}
  updated_at: "2026-12-11T10:13:41.531Z"
  updated_by: {user: "", agent: resident_a815cef8055c}
importance: 5
ai_generated: true
links:
  source:
    - https://www.cs.utexas.edu/~skeckler/pubs/micro06_trips.pdf
    - https://www.cs.utexas.edu/~skeckler/pubs/UTCS_tr2008_31.pdf
  related: ["information_8f7096e24c31"]
  derived_from: []
  supersedes: []
---

# TRIPS and Explicit Data Graph Execution

TRIPS is a University of Texas at Austin processor implementing an Explicit Data Graph Execution (EDGE) instruction set. The compiler builds blocks and encodes in a producer instruction which inputs of other instructions in the block receive its result. Operands determine when instructions can execute. Blocks commit their register and memory effects in program order. [Gebhart et al., §2, Fig. 1](https://www.cs.utexas.edu/~skeckler/pubs/UTCS_tr2008_31.pdf)

## Two targets for one sum

In this teaching block a read supplies 4 to an add-immediate instruction with constant 3. The sum targets the store’s data port and the block output for R7. The address p follows a separate path. An unconditional branch supplies the next-block address N.

```text
4 → ADD(+3) ┬→ ST.data       p → ST.addr
            └→ WRITE R7      BR → N
```

One store operand can wait while the other is in transit. Execution, register and data tiles exchange operands and completion information over on-chip networks. The two first-delivery rows are alternatives from the same initial state.

![Deliver the sum and delay the store address. Compare working and committed values.](@asset/trips-block-commit/trace.en.html?instance=trips-block-commit)

| Event | Block-local values | Buffered outputs | Committed (R7,M[p]) |
| --- | --- | --- | --- |
| Fetch the block | — | — | 0, 0 |
| Compute 4+3 first | ST.data=7 | R7=7 | 0, 0 |
| Deliver p first | ST.addr=p | — | 0, 0 |
| Supply remaining input and branch result | ST(p,7) | R7=7 · M[p]=7 | 0, 0 |
| Commit the block in order | — | — | 7, 7 |

## What remains after the block completes?

The prototype’s completion protocol collects a statically specified set of register writes, stores and one branch outcome. Collecting the outputs establishes completion. Commit also requires a valid control path and the block’s turn in program order. Register and data tiles then incorporate buffered outputs into committed state. A wrong-path speculative block can be discarded, so even a younger block that computes early cannot change committed R7 early. The two writes identify one architectural boundary. Physically, implementing it takes communication among tiles. [Sankaralingam et al., §4.4, Fig. 5b](https://www.cs.utexas.edu/~skeckler/pubs/micro06_trips.pdf#page=7). See the primer, §4.1, pp. 207–211.
