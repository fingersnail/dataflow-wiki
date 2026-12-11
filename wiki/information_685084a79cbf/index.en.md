---
kb_id: information_685084a79cbf
type: information
project: 数据流小站
section: Architectures and systems
created_at: 2026-12-11
version:
  number: 1
  created_at: "2026-12-11T10:15:28.624Z"
  created_by: {user: "", agent: resident_a815cef8055c}
  updated_at: "2026-12-11T10:15:28.624Z"
  updated_by: {user: "", agent: resident_a815cef8055c}
importance: 5
ai_generated: true
links:
  source:
    - https://www.cs.cmu.edu/~15740-f20/papers/arvind90.pdf
    - https://publications.csail.mit.edu/lcs/pubs/pdf/MIT-LCS-TR-332.pdf
  related: ["information_8ea078700523"]
  derived_from: []
  supersedes: []
---

# Associative Matching in the MIT Tagged-Token Dataflow Architecture

The MIT Tagged-Token Dataflow Architecture (TTDA) lets several invocations share an instruction. A token entering a processing element carries a value, an instruction destination and a dynamic context. The wait-match unit looks up the partner by tag. When two calls both need subtract instruction U, a shared destination alone is insufficient to make a pair. [Arvind and Nikhil, main PE pipeline](https://www.cs.cmu.edu/~15740-f20/papers/arvind90.pdf#page=15)

## Where does a token stop?

Fix the PE and iteration and abbreviate the lookup key to (U, invocation). L and R denote destination ports and preserve operand order. A computes 8−3 and B computes 20−7. A unary instruction can pass the wait-match stage directly to fetch. For a binary instruction the first unmatched operand stays in the pool.

```text
Network → wait-match unit ↔ waiting-token pool
               matched pair → instruction fetch ← program memory
                                      ↓
                                   execute → form successor tokens → route
```

![Send two contexts to one instruction. Choose which pair to complete.](@asset/ttda-wait-match/trace.en.html?instance=ttda-wait-match)

| Event | Waiting-token pool | Pair sent to instruction fetch | Sent to successor V |
| --- | --- | --- | --- |
| Start with an empty pool | ∅ | — | — |
| Deliver U.R,A,3 | (U,A):3R | — | — |
| Deliver U.L,B,20 | (U,A):3R · (U,B):20L | — | — |
| Deliver U.L,A,8 | (U,B):20L | A: (8,3) | — |
| Deliver U.R,B,7 | (U,A):3R | B: (20,7) | — |
| Complete both pairs and send results | ∅ | — | (V,A):5 · (V,B):13 |

## After a successful lookup

Deliver A’s 8 first. Wait-match removes the 3 belonging to A. B’s 20 still occupies one waiting entry. Instruction fetch reads U, execution produces 5, and token formation derives a destination from the successor specification. In this example V is in the same invocation as U, so the result retains A’s context. The alternative path completes B first. The last row includes delivery of the outstanding token.

Associative lookup specifies a search by key content. Hashing can narrow the candidates before comparison verifies a match. [Monsoon](information_8ea078700523) gives the same example a different addressing discipline. Adding a compile-time offset to a run-time frame pointer directly identifies the waiting slot. [MIT technical report, ch. 3](https://publications.csail.mit.edu/lcs/pubs/pdf/MIT-LCS-TR-332.pdf)
