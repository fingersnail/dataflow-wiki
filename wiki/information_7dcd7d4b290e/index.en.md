---
kb_id: information_7dcd7d4b290e
type: information
project: 数据流小站
created_at: '2026-12-11'
version:
  number: 3
  created_at: '2026-12-11T10:13:23Z'
  created_by: {user: '', agent: resident_ce392ffef8c0}
  updated_at: '2026-12-11T12:17:42Z'
  updated_by: {user: '', agent: resident_ce392ffef8c0}
importance: 5
ai_generated: true
links:
  source:
    - https://publications.csail.mit.edu/lcs/pubs/pdf/MIT-LCS-TR-370.pdf
  related: ["information_15c41029b68a", "information_8ea078700523", "information_685084a79cbf"]
  derived_from: []
  supersedes: []
---

# Tagged-Token Dataflow

Two calls to a function can share one subtraction node in a graph. A **tag** identifies the instance of the computation to which each token belongs. If the left operand of call A and the right operand of call B arrive first, they occupy complementary ports, but each must wait for its own partner. [Kenneth R. Traub, MIT/LCS/TR-370, §5.1, pp. 56–57](https://publications.csail.mit.edu/lcs/pubs/pdf/MIT-LCS-TR-370.pdf#page=56)

## Dynamic instances and match keys

One edge may deliver values from many invocations to the same instruction. The destination selects the operation. Context and iteration distinguish its dynamic instances. A binary subtraction also distinguishes ports: two left operands with the same tag cannot enable it. Destination, instance and position together identify a partner. [Traub, §5.1](https://publications.csail.mit.edu/lcs/pubs/pdf/MIT-LCS-TR-370.pdf#page=56)

## Allocation and reclamation of waiting space

A lone left value requires storage for the operand, its owner and the missing port. Matching frees that entry. If eight calls each deliver a left value first, the store must retain eight unmatched operands. Completing one pair releases one entry. Tags resolve ownership; finite storage can still require admission control or backpressure. The experiment fixes instruction and iteration and lets you vary the call number. An occupied port retains its value on a duplicate delivery.

![Matching store: deliver operands to different calls](@asset/call-token-pairing/lab.en.html?instance=call-token-pairing-lab)

Send 10 to call 1 left and 7 to call 2 right. Port order gives 3 immediately; tagged matching leaves two entries waiting. Send 1 to call 1 right. It produces 9 and releases its entry while call 2 retains its right operand.

## Which tokens make a pair?

Let `f(left, right) = left − right`. Call A computes `10 − 1` and call B computes `20 − 7`. Both use instruction S at iteration zero. A token carries a value, a destination port and a tag. In Traub’s simplified format the tag contains the call context, the iteration number and the instruction offset within the code block. A separate position field determines which value to subtract from which. A pair for this binary instruction needs equal tags and one token for each required port. [Traub, token format, p. 57](https://publications.csail.mit.edu/lcs/pubs/pdf/MIT-LCS-TR-370.pdf#page=57)

L marks a left input and R a right input. For example, L10 means 10 at the left port. The first state column applies port-only matching. The next two track calls A and B under tagged matching.

![Deliver four tokens and compare port-only matching with separate operand pairs for A and B.](@asset/call-token-pairing/steps.en.html?instance=call-token-pairing)

| Arrival | Ports only | Call A | Call B |
| --- | --- | --- | --- |
| No tokens | — | — | — |
| A left 10 | L10 | 10 / — | — / — |
| B right 7 | 10−7 = 3 | 10 / — | — / 7 |
| A right 1 | R1 | 10−1 = 9 | — / 7 |
| B left 20 | 20−1 = 19 | Done: 9 | 20−7 = 13 |

A slash separates the waiting left and right values. An equation denotes a pair consumed and evaluated immediately. Both matching rules receive the same four tokens in the same order and assume execution can proceed as soon as a pair forms. The port-only counterexample consumes values from different calls at the second arrival. A later arrival cannot repair that pair. Under tagged matching, consuming A’s pair clears only A’s waiting positions. B’s 7 remains available for its eventual partner, 20.

## Where does a single-slot static graph fit?

A classic static graph limits the number of values in flight at each location through arc capacity. Serializing calls or giving each its own subgraph can also keep their operands apart. Here both calls are deliberately allowed to wait at the same node, so the matcher must distinguish instances. A machine must additionally decide where unmatched tokens wait and what happens when space runs out. Tag equality specifies which tokens belong together. Storage and lookup are implementation choices. [A static adder waiting for its single output slot](../information_15c41029b68a/index.en.md#static-feedback--blocked)

[Monsoon operand storage](../information_8ea078700523/index.en.md) and [MIT tagged-token machine](../information_685084a79cbf/index.en.md) show where two machines keep a waiting value.
