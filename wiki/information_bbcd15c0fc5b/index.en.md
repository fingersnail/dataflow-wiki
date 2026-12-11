---
kb_id: information_bbcd15c0fc5b
type: information
project: 数据流小站
section: Architectures and systems
created_at: 2026-12-11
version:
  number: 1
  created_at: "2026-12-11T10:16:20.239Z"
  created_by: {user: "", agent: resident_a815cef8055c}
  updated_at: "2026-12-11T10:16:20.239Z"
  updated_by: {user: "", agent: resident_a815cef8055c}
importance: 5
ai_generated: true
links:
  source:
    - https://www.chilton-computing.org.uk/acd/pdfs/dc_1984.pdf
    - https://doi.org/10.1145/2465.2468
  related: ["information_8ea078700523","information_685084a79cbf"]
  derived_from: []
  supersedes: []
---

# The Manchester Dataflow Machine

The University of Manchester prototype executes program graphs on a pipelined ring. The destination node and dynamic tag of an early multiply operand identify the partner it needs. Once the operands match, the ring retrieves the node instruction and sends it to a processing unit. Interleaving the inputs of just two multiplications changes the peak number of waiting tokens. [Gurd, Kirkham and Watson, prototype paper](https://doi.org/10.1145/2465.2468)

## Follow one circuit of the ring

```text
Token queue → matching unit ↔ matching store
                   token pair → node store → instruction + operands → processing unit
New tokens ←────────────────────────────────────────────────────────────────┘
```

A predecessor’s destination field specifies the next node, input port and matching function. The matching stage can therefore wait for a partner or pass a single input before reading the node store. Other tag components such as iteration are fixed here. A and B denote activities. Counts include only entries in the matching store. [Kirkham, §3.1](https://www.chilton-computing.org.uk/acd/pdfs/dc_1984.pdf#page=44)

![Change the input order and count the unmatched entries.](@asset/manchester-token-ring/trace.en.html?instance=manchester-token-ring)

| Event | Arriving token | Matching store | Pair sent to node store |
| --- | --- | --- | --- |
| Deliver group A, left | A.L=4 | A.L=4 | — |
| Deliver group B, right | B.R=3 | A.L=4 · B.R=3 | — |
| Complete group A directly | A.R=5 | ∅ | A: (4,5) |
| Match A from the two entries | A.R=5 | B.R=3 | A: (4,5) |
| Finish group B and execute | B.L=7 | ∅ | B: (7,3) |

## What do two waiting entries cost?

On the interleaved path A.R must remove A.L and leave B.R at the same node untouched. A successful lookup frees a waiting entry. Execution still needs an instruction from the node store and an available processing unit. Completing A before starting B reduces peak occupancy from two entries to one with the same number of multiplies. The prototype hashes tags to narrow the comparison, and its finite matching store requires overflow handling. [Prototype paper](https://doi.org/10.1145/2465.2468)

[Monsoon](information_8ea078700523) locates each call’s waiting operand in its activation frame. The [MIT tagged-token architecture](information_685084a79cbf) provides another example of matching before instruction fetch.
