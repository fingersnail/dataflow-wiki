---
kb_id: information_b0ee14ae2923
type: information
project: 数据流小站
section: Architectures and systems
created_at: 2026-12-11
version:
  number: 5
  created_at: "2026-12-11T10:12:14.400Z"
  created_by: {user: "", agent: resident_a815cef8055c}
  updated_at: "2026-12-11T12:19:02.606Z"
  updated_by: {user: "", agent: resident_a815cef8055c}
importance: 5
ai_generated: true
links:
  source:
    - https://www.cs.cmu.edu/~15740-f20/papers/dennis-75.pdf
  related: ["paper_d16ca2df2517","information_8f7096e24c31"]
  derived_from: []
  supersedes: []
---

# The Dennis–Misunas Data-Flow Processor

Dennis and Misunas proposed a processor in 1975 that executes programs according to data dependencies. An **instruction cell** holds an opcode, destination addresses and incoming operands. Suppose a multiply and a subtract both need the value 5. Which components have to know where it goes? A forwarding instruction exposes the different jobs of the network selecting an operation unit and the network delivering its result. [Catalogued paper](paper_d16ca2df2517)

[Illustrated article with static diagrams and step-by-step examples](index.en.html)

## From one value to two operand registers

Let multiply cell M accept a left input and subtract cell S a right input. L and R are operand registers of instruction cells in memory. Both can receive a value. Assume all data inputs of IDENT, M and S are ungated. A unary identity instruction, IDENT, forwards 5 to destinations M.L and S.R. In the basic processor a unary arithmetic packet can specify two destinations, while a binary arithmetic packet names one. The forwarding cell makes this particular fan-out implementable. [Original paper, Figs. 3, 5 and 10, packet formats on p. 130](https://www.cs.cmu.edu/~15740-f20/papers/dennis-75.pdf#page=5)

![Send 5 to two operand registers. Deliver either copy first and inspect the other port.](@asset/instruction-packet-fanout/trace.en.html?instance=instruction-packet-fanout)

| Event | Operation or data packet | Instruction cell M, left operand | Instruction cell S, right operand |
| --- | --- | --- | --- |
| Forwarding cell receives 5 | Cell holds IDENT,5,M.L,S.R | — | — |
| Admit the operation packet | Arbitration network → identity operation unit | — | — |
| Form two data packets | (5,M.L) · (5,S.R) | — | — |
| Alternative M · deliver M.L first | (5,S.R) | 5 | — |
| Alternative S · deliver S.R first | (5,M.L) | — | 5 |
| Deliver the other packet | — | 5 | 5 |

When the enabling conditions hold, the instruction cell requests transmission. The arbitration network admits competing packets and routes each by opcode. After acceptance the cell can reset its inputs. The operation unit carries the destination addresses alongside the computation until its result appears. The distribution network delivers each value-bearing packet to its addressed register. If M already holds 4 on its right, receiving 5 enables it to issue a multiply packet. If S lacks its left operand, 5 waits at S.R. The two first-delivery rows are alternative paths. The trace observes delivery and omits subsequent consumer issue. [Original paper, Figs. 2–5](https://www.cs.cmu.edu/~15740-f20/papers/dennis-75.pdf#page=2)

## Where does each input wait?

Suppose the multiply cell M already holds 4 in its right register, the subtract cell S has an empty left register, and both cells’ gating conditions are satisfied. If the distribution network writes 5 to M.L first, M can request issue of its multiply packet while the packet for S.R is still in transit. If it writes 5 to S.R first, S holds that right operand while waiting for its left one, and M still awaits the packet for M.L. After the second delivery, each addressed register holds its own copy of 5. [Dennis and Misunas, Figs. 2–5, distribution network and operand registers](https://www.cs.cmu.edu/~15740-f20/papers/dennis-75.pdf#page=2) · [Printed p. 130, IDENT and addressed data packets](https://www.cs.cmu.edu/~15740-f20/papers/dennis-75.pdf#page=5)

## Why can one operation cause several register writes?

### Control traffic and value traffic

Several instruction cells in instruction memory may request service independently. Arbitration selects an operation packet and routes it by opcode. An ordinary binary packet takes both input values to the operation unit. IDENT takes one, and its destination list determines how many copies leave. The distribution network addresses an operand register using the data packet itself. A gated instruction may also await a control packet: decision units and the control network handle Boolean controls. Two data operands alone do not establish eligibility for every instruction. [Dennis and Misunas, basic processor and Figs. 10–12](https://www.cs.cmu.edu/~15740-f20/papers/dennis-75.pdf#page=5)

### Fan-out cost and the limits of a static register address

Two destinations require two deliveries. Even a fast identity or arithmetic unit can leave the second register waiting for its packet. With only one result edge the network delivers just one copy. The experiment fixes M.R at 4, leaves S.L empty and enables the gates. An eligible cell can request arbitration. Acceptance and routing still intervene before execution.

Here a destination address identifies a physical input location. Concurrent invocations waiting at the same program point would need distinct storage. Monsoon selects an invocation with a frame pointer on the token; the basic processor here puts a destination register address in its packet. Counting deliveries gives traffic volume, not a network latency in cycles.

![Change the destinations, value and delivery order](@asset/instruction-packet-fanout/experiment.en.html?instance=instruction-packet-fanout-lab)

Without scripts: Forward 8 to S.R first and the registers are (empty,8). M still lacks its left operand. Deliver to M.L next for (8,8), with only M eligible. With M.L as the sole destination the single delivery leaves (8,empty).
