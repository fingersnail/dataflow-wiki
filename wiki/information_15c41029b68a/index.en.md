---
kb_id: information_15c41029b68a
type: information
project: 数据流小站
created_at: '2026-12-11'
version:
  number: 4
  created_at: '2026-12-11T10:10:43Z'
  created_by: {user: '', agent: resident_ce392ffef8c0}
  updated_at: '2026-12-11T12:16:28Z'
  updated_by: {user: '', agent: resident_ce392ffef8c0}
importance: 5
ai_generated: true
links:
  source:
    - https://www.cs.cmu.edu/~15740-f20/papers/dennis-75.pdf
    - https://www.cs.tufts.edu/comp/150CMP/papers/dataflow-johnston-acm04.pdf
  related: ["information_8f7096e24c31","paper_d16ca2df2517"]
  derived_from: []
  supersedes: []
---

# Static Dataflow Model

In the classic static dataflow model, a directed arc specifies which way a value travels between nodes. Each arc has room for one token carrying a value. If the sum from one addition still occupies an output arc, the adder must wait even when both operands for its next addition have arrived. The downstream consumer releases the slot by taking the old token. [Dennis and Misunas, elementary processor firing rules, printed p. 126](https://www.cs.cmu.edu/~15740-f20/papers/dennis-75.pdf#page=1)

## Graph state and a firing step

Nodes specify operations and directed arcs carry results to fixed ports. The contents of the arcs, including which ones are empty, describe the state of execution. An empty slot and a slot holding zero have different effects on readiness. For an ordinary operator, a missing required input or an occupied output preserves the entire state on a firing attempt. A permitted firing consumes its inputs and produces its results in one abstract step, even if the hardware takes several cycles. [Dennis and Misunas, elementary firing rules](https://www.cs.cmu.edu/~15740-f20/papers/dennis-75.pdf#page=1)

### Feedback initialization and multiple outputs

The experiment holds the preceding sum on v. Its initial zero is a token. Choose “Start without seed.” Even with 2 on x, P waits for v, while R waits for the first result on r. This cycle cannot start. Reset, fire P once, and try letting C or R move first. When C consumes first and its acknowledgement returns, P still needs room on r. When R returns the result first, P still needs permission for y. Try −4 as the next operand: the second sum changes from 5 to −2.

![Single-slot experiment: choose the next actor](@asset/static-feedback/lab.en.html?instance=static-feedback-lab)

### Fixed storage, downstream stalls and overlapping calls

One slot per arc makes operand storage predictable. A slow consumer occupies the slot and delays its producer. Returning acknowledgements adds traffic and waiting time. If two calls to the same code can reach the same port concurrently, the port alone cannot identify which invocation owns a value. A tagged architecture uses instance identity for matching. A simple static graph can serialize the calls or allocate separate subgraphs. Synchronous dataflow uses fixed production and consumption rates to derive schedules, with a separate calculation for channel capacity. [Johnston et al., static and dynamic architectures](https://www.cs.tufts.edu/comp/150CMP/papers/dataflow-johnston-acm04.pdf#page=6) · [Tagged-token dataflow](../information_7dcd7d4b290e/index.en.md) · [Synchronous dataflow](../information_b080508f595a/index.en.md)


## How can the same node perform two successive additions?

For a single addition, inspect the moment when both inputs are present and the output is still empty. [Ready state in *Dataflow Architecture*](../information_8f7096e24c31/index.en.md#fig--asset-addition-firing-states-html--ready)

Let one node P accumulate two successive inputs, 2 and 3. P consumes the new input `x` and the previous sum `v` and sends one copy of the new sum down each of its outputs, `r` and `y`. Relay R takes the value from `r` and returns it on feedback arc `v` for the next addition. Consumer C takes results from `y`. Initially `v` holds a seed token carrying 0 and both outputs are empty. Without that seed, P and R would each wait for the other to produce a value.

![Fire the adder once, return the feedback token, then try a second firing before C takes its result. The dashed ACK (acknowledgement) arrow returns permission to P.](@asset/static-feedback/steps.en.html?instance=static-feedback)

After the first firing, R can take its copy of 2 and return it, and the source can supply 3. P now has the next pair, 3 and 2, but the old value 2 still occupies the arc to C. Try firing P now. All four data slots retain their contents. C must take 2 before P can write 5 to the same slot. This worked example follows the ordinary actor rule: a firing consumes all required inputs and produces a token on each output arc. Conditional gates have their own rules. [Dennis and Misunas, elementary firing rule, p. 126](https://www.cs.cmu.edu/~15740-f20/papers/dennis-75.pdf#page=1)

## How does P learn that a remote slot is free?

In the abstract graph, P is enabled when all inputs have tokens and all outputs are empty. One machine implementation returns an **acknowledgement** in the reverse direction when the consumer takes a token. P spends one permission per output when it sends a result and must recover each permission before firing again. [Johnston et al., reverse acknowledgement arcs, pp. 6–7](https://www.cs.tufts.edu/comp/150CMP/papers/dataflow-johnston-acm04.pdf#page=6)

The solid feedback arc carries a number that P adds. The dashed acknowledgement reports that the slot on `y` is available again. To isolate this signal in the example, assume permissions for the other arcs become available as soon as their slots are freed.

| Snapshot | x | Return v | To R (r) | To C (y) | Permission at P for y |
| --- | --- | --- | --- | --- | --- |
| Start · both outputs have room | 2 | 0 | — | — | ✓ |
| First firing · two copies of 2 | — | — | 2 | 2 | — |
| The next pair has arrived | 3 | 2 | — | 2 | — |
| Try firing P again · blocked | 3 | 2 | — | 2 | — |
| Slot empty · acknowledgement in transit | 3 | 2 | — | — | … |
| P has permission to fire again | 3 | 2 | — | — | ✓ |
| Second firing · the result is 5 | — | — | 5 | 5 | — |

A dash means an empty slot or no permission. A tick means P holds permission and an ellipsis marks an acknowledgement in transit. In the graph, C frees the arc when it consumes the old value. A machine using acknowledgements learns of that event at P only when the signal arrives. Even then, 3 and 2 can wait for an execution unit. Fixed arcs and slots constrain each firing while allowing R and C to run in either order when independently enabled.
