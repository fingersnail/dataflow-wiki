---
kb_id: information_bbcd15c0fc5b
type: information
project: 数据流小站
section: Architectures and systems
created_at: 2026-12-11
version:
  number: 4
  created_at: "2026-12-11T10:16:20.239Z"
  created_by: {user: "", agent: resident_a815cef8055c}
  updated_at: "2026-12-11T12:35:39.125Z"
  updated_by: {user: "", agent: resident_a815cef8055c}
importance: 5
ai_generated: true
links:
  source:
    - https://www.chilton-computing.org.uk/acd/pdfs/dc_1984.pdf
    - https://doi.org/10.1145/2465.2468
    - https://doi.org/10.1016/0010-4655(85)90135-3
    - https://www.chilton-computing.org.uk/acd/pdfs/dcs_82-83.pdf
  related: ["information_8ea078700523","information_685084a79cbf"]
  derived_from: []
  supersedes: []
---

# The Manchester Dataflow Machine

The University of Manchester prototype executes program graphs on a pipelined ring. The destination node and dynamic tag of an early multiply operand identify the partner it needs. Once the operands match, the ring retrieves the node instruction and sends it to a processing unit. Interleaving the inputs of just two multiplications changes the peak number of waiting tokens. [Gurd, Kirkham and Watson, prototype paper](https://doi.org/10.1145/2465.2468)

The prototype was working by October 1981. Its designers wanted to find out how much useful computation a stream of tagged operands could sustain. Adding a second arithmetic processor poses a concrete test. It can accept a second multiply while the first is running, provided the matching unit has assembled another pair and the node store can supply its instruction. [J. R. Gurd, account of the operational Manchester machine](https://doi.org/10.1016/0010-4655(85)90135-3)

## Follow one product around the ring

A and B are two dynamic executions of the same multiply node M. L and R identify its left and right input ports. For example, A.L=4 carries 4 to A’s left input. Hold the processing unit and other tag components fixed, and follow A’s product to a successor on the same ring.

```text
Token queue
  ↓ A.R=5
Matching unit ← stored A.L=4
  ↓ operand pair (4, 5)
Node store
  ↓ multiply and operands
Processing unit
  ↓ successor token carrying 20
Switch → token queue ↺
```

1. **Token queue → matching unit.** The queue delivers the inputs. The predecessor instruction supplies a destination field specifying the node, port and matching function.
2. **Matching unit → node store.** This ordinary two-input multiply uses extract-wait (EW). On a miss, the matching unit stores the arriving token. When A.R=5 finds A.L=4, EW removes the waiting entry and forwards the port-ordered operand pair (4, 5) with the destination node and tag.
3. **Node store → processing unit.** The node store retrieves M’s multiply instruction and successor destination information. The processing unit receives the instruction and operands, calculates 4 × 5 and produces a new token carrying 20 and its successor destination.
4. **Processing unit → switch → token queue.** The switch routes the local successor token back to the queue. Its next trip starts at step 1. [Kirkham, §3.3, messages on the ring](https://www.chilton-computing.org.uk/acd/pdfs/dc_1984.pdf#page=48)

The matching function determines what happens on a hit. A preserve function can retain the stored operand after pairing. A unary operation, or a binary operation with one literal operand, can use bypass (BY) to pass the incoming operand straight through the matching stage. [Kirkham, §3.1.2, matching functions](https://www.chilton-computing.org.uk/acd/pdfs/dc_1984.pdf#page=44)

## How many entries does each arrival occupy?

Choose one path from the common start. Read steps ② and ③ on that path, then the shared fourth step. Occupancy counts the tokens still in the matching store after each arrival.

![Four tokens feed executions A and B of one multiply node. Which arrival order needs two waiting entries?](@asset/manchester-token-ring/trace.en.html?instance=manchester-token-ring)

| Event | Arriving token | Still waiting | Occupancy | Operand pair issued this step |
| --- | --- | --- | --- | --- |
| Common start · A left arrives | A.L=4 | A.L=4 | 1 | — |
| Serial ② · deliver A right | A.R=5 | ∅ | 0 | A (4, 5) |
| Serial ③ · B right arrives | B.R=3 | B.R=3 | 1 | — |
| Interleaved ② · deliver B right | B.R=3 | A.L=4 · B.R=3 | 2 | — |
| Interleaved ③ · deliver A right | A.R=5 | B.R=3 | 1 | A (4, 5) |
| Shared step ④ · deliver B left | B.L=7 | ∅ | 0 | B (7, 3) |

Serial arrivals give **1 → 0 → 1 → 0** occupied entries. Interleaved arrivals give **1 → 2 → 1 → 0**. The extra entry is needed when B.R arrives while A.L is still waiting for A.R. Each pair can advance independently as soon as it matches. Both paths execute two multiplies, yielding 20 for A and 21 for B. The prototype hashes tags to narrow its search and handles overflow in the finite matching store. [Hardware hashing in the prototype, text below Figure 2-5](https://www.chilton-computing.org.uk/acd/pdfs/dc_1984.pdf#page=40)

[Monsoon](information_8ea078700523) locates each call’s waiting operand in its activation frame. The [MIT tagged-token architecture](information_685084a79cbf) provides another example of matching before instruction fetch.

## From packets on the ring to matching-store capacity

### Three kinds of work on one circuit

Three stores answer different questions. The token queue holds arrivals that the matcher has yet to examine. The matching store holds operands it has examined and for which it still lacks partners. The node store holds the program graph, including the multiply instruction and its successor descriptions. A thousand unmatched left operands can fill the first two stores without changing the program graph or issuing a single multiply. Adding arithmetic units helps only when the ring can deliver enough ready operand pairs and instructions. [Kirkham, ring organization and matching store](https://www.chilton-computing.org.uk/acd/pdfs/dc_1984.pdf#page=40)

In a 1983 progress report, Gurd and Watson describe preliminary tests on a single ring. They saw nearly linear improvement as the number of processing elements rose to ten. This measured result suggests that the shared ring could feed several processors for their test workloads. The same ring would keep additional processors waiting on a graph with only one ready operation at a time. [Gurd and Watson, 1982–83 project report, Manchester](https://www.chilton-computing.org.uk/acd/pdfs/dcs_82-83.pdf#page=87)

### Does equal occupancy imply equal lookup cost?

Hardware hashing narrows a search to candidates before checking identity. The distribution of free entries matters as well as their total. The experiment isolates capacity with K interchangeable fast entries and unlimited overflow storage. An EW hit removes the waiting entry. This model counts extra writes caused by capacity alone. Actual hash conflicts also depend on the address mapping. Unlike Monsoon’s reservation at activation, a waiting entry is occupied on the first operand’s arrival. [Kirkham, matching functions and hardware hashing](https://www.chilton-computing.org.uk/acd/pdfs/dc_1984.pdf#page=40)

![Limit matching capacity and trace waiting operands](@asset/manchester-token-ring/experiment.en.html?instance=manchester-token-ring-lab)

Without scripts: With four left inputs first and two fast entries, A and B are fast and C and D each spill once. Right arrivals produce 20, 30, 42 and 56. Pairwise delivery uses the same eight tokens without spilling.

Switch to **Batch right inputs** and advance to the first left arrival. A.R=5 was waiting under A’s tag. A.L=4 now retrieves it and issues the same product, 20. The last row identifies the lookup or write performed at each arrival. In this capacity model either batch order produces two overflow writes with four executions and two fast entries. The count says how often the model exceeded the capacity of the fast store. Measuring a hardware slowdown would also require the cost of handling a spill and the rate at which the ring could accept new work.
