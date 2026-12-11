---
kb_id: information_685084a79cbf
type: information
project: 数据流小站
section: Architectures and systems
created_at: 2026-12-11
version:
  number: 2
  created_at: "2026-12-11T10:15:28.624Z"
  created_by: {user: "", agent: resident_a815cef8055c}
  updated_at: "2026-12-11T10:50:37.861Z"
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

1. Network → wait-match unit ↔ waiting-token pool.
2. Matched operands → fetch instruction U from program memory.
3. Execute U → form result token → route to successor V.

[TTDA report, §3.1, pp. 30–31, Fig. 3-1](https://publications.csail.mit.edu/lcs/pubs/pdf/MIT-LCS-TR-332.pdf#page=38)

Read down to the common fork, then follow **only A①–A③ or only B①–B③**, followed by the join row. Both choices start with A’s 3 and B’s 20 waiting. The send column counts results cumulatively. Each path shows one legal schedule in which the first pair finishes before another input arrives.

![From the two-entry pool choose a late input. Compare the candidate keys and see which entry stays.](@asset/ttda-wait-match/trace.en.html?instance=ttda-wait-match)

| Event | Waiting-token pool | Pair sent to instruction fetch | Sent to V (cumulative) |
| --- | --- | --- | --- |
| Start with an empty pool | ∅ | — | — |
| Deliver U.R,A,3 | (U,A):3R | — | — |
| Common fork · deliver U.L,B,20 | (U,A):3R · (U,B):20L | — | — |
| A① Deliver U.L,A,8 | (U,B):20L | A: (8,3) | — |
| A② Fetch, subtract and send 5 | (U,B):20L | — | (V,A):5 |
| A③ Deliver missing U.R,B,7 | ∅ | B: (20,7) | (V,A):5 |
| B① Deliver U.R,B,7 | (U,A):3R | B: (20,7) | — |
| B② Fetch, subtract and send 13 | (U,A):3R | — | (V,B):13 |
| B③ Deliver missing U.L,A,8 | ∅ | A: (8,3) | (V,B):13 |
| Join · both executions finished | ∅ | — | (V,A):5 · (V,B):13 |

## How is one waiting entry selected?

Consider incoming U.L,A,8. U names the destination instruction, A identifies the call, and L marks the value as the left operand. Suppose hashing picks a candidate group containing both waiting tokens. This is an illustration of a collision. With PE and iteration fixed, the matching key is abbreviated to (instruction, call).

| Candidate | Compare with (U,A) | Wait-match action |
| --- | --- | --- |
| (U,B), left 20 | Destination agrees, call differs | Keep the entry for B |
| (U,A), right 3 | Both fields agree | Remove the entry and pass (8,3) to fetch in port order |

Hashing narrows the search. Comparing keys identifies the waiting partner. Fetch reads U, execution computes 8−3, and token formation addresses the 5 to V in context A. [Arvind and Nikhil, Wait-Match Unit, p. 314](https://www.cs.cmu.edu/~15740-f20/papers/arvind90.pdf#page=15)

[Monsoon](information_8ea078700523) locates a waiting operand directly. The token supplies a frame pointer for the call, and the instruction supplies a slot offset. Adding them yields the waiting address. [Arvind and Nikhil, frame comparison, p. 317](https://www.cs.cmu.edu/~15740-f20/papers/arvind90.pdf#page=18)
