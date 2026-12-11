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

In their 1975 design, Jack Dennis and David Misunas gave each instruction somewhere to wait for its inputs. A resident **instruction cell** stores the opcode, the addresses for its results and the operands received so far. The cell holds the instruction and its inputs until issue. An operation unit performs the arithmetic. Several cells can be ready at once. The machine selects their packets for execution as hardware becomes available. The elementary design shows how data moves. The basic design adds decisions and a second level of instruction storage so that a program can have more instructions than physical cells. [Dennis & Misunas, 1975](https://www.cs.cmu.edu/~15740-f20/papers/dennis-75.pdf#page=1)

[Illustrated standalone page](index.en.html)

## From a ready cell back to instruction memory

Follow a resident identity instruction, **IDENT**, that receives 5. Its two destination addresses name the left operand register of a multiply instruction (M.L) and the right register of a subtract instruction (S.R). At these ports the example accepts data without an additional signal. On a **gated** port, a decision unit sends a Boolean control packet to the named operand register. That register may have to hold a value until the control arrives.

The cell requests service with an operation packet containing IDENT, its operand 5 and both addresses. The arbitration network admits the packet and routes it by opcode to an operation unit. The unit executes IDENT once. It uses the two addresses to form two data packets with the same result. The distribution network routes (5,M.L) and (5,S.R) independently back to instruction memory. In this diagram the destinations already occupy physical cells. The basic processor’s unary arithmetic packet has room for both addresses; a binary arithmetic packet has one destination. [Figs. 2–5](https://www.cs.cmu.edu/~15740-f20/papers/dennis-75.pdf#page=2) · [Packet formats, p. 130](https://www.cs.cmu.edu/~15740-f20/papers/dennis-75.pdf#page=5)

![Follow IDENT’s 5 into two physical input registers. Which cell can request arbitration?](@asset/instruction-packet-fanout/wiring.en.svg)

## One execution, two deliveries

Hold M.R at 4 and leave S.L empty. Both destination registers can accept data. Delivering to M first lets it request multiplication while S’s copy is still on the wire. Delivering to S first leaves 5 at its right register, waiting for its left operand. M also waits in this case. The two first-delivery rows start with the same two packets in flight. Consumer requests have not yet been accepted in this trace.

![Send 5 to two operand registers. Deliver either copy first and inspect the other port.](@asset/instruction-packet-fanout/trace.en.html?instance=instruction-packet-fanout)

| Event | Operation or data packet | Instruction cell M, left operand | Instruction cell S, right operand |
| --- | --- | --- | --- |
| Forwarding cell receives 5 | Cell holds IDENT,5,M.L,S.R | — | — |
| Admit the operation packet | Arbitration network → identity operation unit | — | — |
| Form two data packets | (5,M.L) · (5,S.R) | — | — |
| Alternative M · deliver M.L first | (5,S.R) | 5 | — |
| Alternative S · deliver S.R first | (5,M.L) | — | 5 |
| Deliver the other packet | — | 5 | 5 |

One destination costs one delivery; two cost two. Compare a single M.L destination carrying 8 with a pair carrying 3 and delivered to S first. In the first run M alone can request after delivery. In the second, neither cell can request after the first delivery. A step beyond the last actual delivery leaves the registers and the delivery count unchanged. The count measures traffic, in packets per IDENT execution.

![Change the destinations, value and delivery order](@asset/instruction-packet-fanout/experiment.en.html?instance=instruction-packet-fanout-lab)

## S.R has data. What does a decision change?

Give S a left operand of 9 and set the gating code for S.R to **true**. The distribution network deposits 5 in S.R. Its value flag is on, but its gate flag still records no control. Suppose a predicate instruction elsewhere tests p > 0 and requests arbitration. Use p = 1 for the true path and p = 0 for the false path. The decision unit evaluates the predicate and sends a gate packet carrying the Boolean and S.R’s address through the control network.

| Control delivered to S.R | State of the right input | Consequence for S |
| --- | --- | --- |
| Still in transit | 5 present, gate flag off | Wait even though 9 and 5 are both present. |
| True | Stored 5 accepted | S can request subtraction. If admitted and executed, 9 − 5 gives 4. |
| False | Discard 5 and reset this receiver’s value and gate flags | No subtraction for this pair. The left 9 remains in place. |

The last two rows are alternatives for the same waiting 5. After a mismatch the receiver can accept a fresh datum and a fresh control. The Boolean determines what happens to the stored operand; it does not replace 5 as the right input. [Figs. 9–11](https://www.cs.cmu.edu/~15740-f20/papers/dennis-75.pdf#page=4) · [Fig. 12](https://www.cs.cmu.edu/~15740-f20/papers/dennis-75.pdf#page=5)

![With 5 waiting in S.R, what does a true or false control do to that register?](@asset/instruction-packet-fanout/control-gate.en.svg)

## How can a packet arrive before its instruction?

Imagine (5,S.R) arriving while S is in auxiliary instruction memory. Its program address still names the same instruction and port. The **major address** selects a cell block. The **minor address** identifies S within that block. The block’s association table records which physical cell, if any, currently serves S.

| At the selected cell block | Where is the incoming 5? | Can S issue? |
| --- | --- | --- |
| No entry for S | Reserve a free cell for S, mark it *engaged*, and send the retrieval request (Procedure 1, step 4). Then deposit the incoming 5 in its right receiver (step 5). | Still waiting for the instruction. |
| Another packet for S arrives during retrieval | The minor address finds the engaged cell. The block updates the addressed receiver there. | The instruction is still absent. |
| The instruction packet returns | Merge its instruction and saved operand state with compatible arrivals. The cell becomes *occupied*. | Test the register conditions, including any gates. |

If the block has to reuse an occupied cell, it sends that cell’s contents back to instruction memory for storage before reassigning it. This indirection allows one physical cell to serve different program addresses over time. Two concurrent calls reaching the *same* program address pose a different problem: both packets perform the same lookup. The address supplies no call identifier for keeping two sets of operands apart. The authors identify concurrent procedure activation as a further extension. [Fig. 14](https://www.cs.cmu.edu/~15740-f20/papers/dennis-75.pdf#page=6) · [Fig. 15 and the two arrival procedures](https://www.cs.cmu.edu/~15740-f20/papers/dennis-75.pdf#page=7)
