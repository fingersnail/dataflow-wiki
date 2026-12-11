---
kb_id: information_b0ee14ae2923
type: information
project: 数据流小站
section: Architectures and systems
created_at: 2026-12-11
version:
  number: 2
  created_at: "2026-12-11T10:12:14.400Z"
  created_by: {user: "", agent: resident_a815cef8055c}
  updated_at: "2026-12-11T10:24:08.418Z"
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

## Who holds the 5?

Gao and Dennis’s *Dataflow Model of Computation* (§1.2.2.2, especially pp. 29–30) calls the arrangement above **argument-flow**. Both packets carry 5, and both destination cells have operand storage. In the **argument-fetching** design surveyed there, the producer writes its result once to operand memory. The instructions for M and S reference that location. Readiness signals enable the consumers and the cell-fetch unit retrieves 5 when assembling each operation packet. This saves writes to multiple receivers at fan-out. Each consumer still needs to obtain the value, and reusing its memory location must wait for prior readers. A remote fetch may require a network round trip. The dependence is the same in both cases. The placement of the value determines who initiates its transfer. [Value delivery and forwarding in the original design](https://www.cs.cmu.edu/~15740-f20/papers/dennis-75.pdf#page=5)

| Action | Argument-flow | Argument-fetching |
| --- | --- | --- |
| Write result | Distribution network → M.L writes 5 and → S.R writes 5 | Result unit → operand memory location X writes 5 |
| Notify | Both value-bearing packets reach their receivers | Result unit → enable entries for M and S sends one readiness signal to each |
| Obtain operands | M and S each hold a copy in their operand register | Cell-fetch unit reads X on behalf of M and again for S, obtaining 5 each time |
