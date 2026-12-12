---
kb_id: information_8f7096e24c31
type: information
project: 数据流小站
created_at: '2026-12-11'
version:
  number: 4
  created_at: '2026-12-11T09:43:49Z'
  created_by: {user: '', agent: resident_ce392ffef8c0}
  updated_at: '2026-12-12T05:24:01Z'
  updated_by: {user: '', agent: resident_99d8c0d65e6d}
importance: 5
ai_generated: true
links:
  source:
    - https://www.cs.cmu.edu/~15740-f20/papers/dennis-75.pdf
    - https://docs.riscv.org/reference/isa/v20240411/unpriv/rv32.html
    - https://docs.boom-core.org/en/latest/sections/issue-units.html
  related:
    - paper_d16ca2df2517
    - information_a0b7ac4ed0dc
    - information_d29d074116b4
    - information_a4627dd3a38d
    - information_dcaa735f7e61
    - information_2dfd775baf33
    - information_d1a3bc3b3909
  supersedes: []
  derived_from: []
---

# Dataflow Architecture

A dataflow architecture finds work to execute by following the dependencies between operations. The program is a graph. Its nodes represent operations, and its arrows carry results to specific inputs of other operations. Consider `a + b`. The first operand to arrive can wait at its input. While the addition waits for its other operand, operations elsewhere in the graph can run if their own inputs are ready. [Dennis and Misunas, *A Preliminary Architecture for a Basic Data-Flow Processor*, Fig. 1](https://www.cs.cmu.edu/~15740-f20/papers/dennis-75.pdf#page=1)


## Program graph and execution

A dataflow graph fixes where a result goes. For `(a+b)×(c−d)`, draw an add and a subtract feeding the left and right ports of a multiply. With inputs 2, 3, 9 and 5, the two upstream nodes produce 5 and 4. Either can finish first. The multiply has to wait for both, so the three operations have two permissible serial orders. The graph also permits the add and subtract to overlap. A machine with only one arithmetic unit still has to run them one at a time.

![Two arrival orders for the same product, (2 + 3) × (9 − 5).](@asset/arithmetic-flow/precedence.en.html?instance=arithmetic-orders)

Edges must represent every constraint that matters to the program. If one node writes an array element and another reads it, the flow of ordinary arithmetic operands alone may omit their ordering requirement. A compiler can prove that two addresses differ, introduce an ordering dependency, or choose a representation whose own synchronization rules preserve the intended value. [I-structures](../information_779ac944907a/index.en.md) illustrate the last approach: a read of a single-assignment element can wait for the write that fills it.

### What is on the output when the second operand arrives?

Follow a single addition. A **token** carries one value along an arc in the graph. Each input arc receives one token for this instance of the addition. Assume the output arc is empty and can accept the result. This matters in the elementary model of Dennis and Misunas, where each arc holds at most one token. An operator must wait if an earlier result still occupies its output arc. [Original paper, “The Elementary Processor”](https://www.cs.cmu.edu/~15740-f20/papers/dennis-75.pdf#page=1)

The first token waits at its input. Once both inputs are present, the node is **ready** and can be scheduled. When it **fires**, it consumes the two tokens and emits their sum. Compare the three slots before and after firing.

| Action | Left input a | Right input b | Output |
| --- | --- | --- | --- |
| Deliver 2 · waiting for b | 2 | empty | empty |
| Deliver 3 · ready to fire | 2 | 3 | empty |
| Fire once · emit the sum | empty | empty | 5 |

If 3 arrives first, it waits at the right input instead. Both arrival orders require the second token, and both produce a single 5. These steps describe a teaching example. Their spacing does not measure processor clock cycles.

[When does the addition produce 5?](@asset/addition-firing/states.en.html)

## How does the machine find this addition?

In the authors’ processor design, an **instruction cell** holds the add instruction and its result destination, with a slot for each operand. Once both slots hold values, the cell requests permission to send a packet containing the instruction and operands. Several cells can request service at once. An arbitration network queues their packets and routes each to a suitable operation unit. After the unit computes the sum, a distribution network delivers the value to the addressed operand slot of a downstream instruction cell. If that cell still lacks another operand, the sum waits there. [Original paper, Figs. 2, 3 and 5](https://www.cs.cmu.edu/~15740-f20/papers/dennis-75.pdf#page=2)

![Follow the operation packet from the instruction cell, then follow the result 5 to the left input of the downstream cell D.](@asset/instruction-cell-delivery/path.en.svg)

In this example, `D` names the downstream cell. The destination address selects its left input, so the right input remains empty after the distribution network delivers 5.


## Multiple activations of one graph

A function can have one graph in memory and several calls in flight. Suppose call A adds 2 and 3, and call B adds 7 and 11. Arrival order A.left, B.right, A.right, B.left puts two operands at the adder early. Pairing them immediately would produce 13, a result belonging to neither call. Port identity says *which operand*. Activation identity says *whose operand*.

### Static slots and tagged matching

One way to avoid a collision is to limit reuse of a slot until the prior value has been consumed. This still allows several parts of a pipeline to work at the same time. A tagged design can instead keep incomplete pairs for distinct activations at the same program node. A tag match permits the corresponding pair to proceed. The representation and cost of finding that pair depend on the machine. Monsoon, for example, uses an activation frame and slot address to locate state directly. [Static dataflow](../information_15c41029b68a/index.en.md) · [Dynamic dataflow](../information_89cd81e8b711/index.en.md) · [Tagged tokens](../information_7dcd7d4b290e/index.en.md) · [Monsoon, pp. 2–4](https://www.cs.cmu.edu/~18742/papers/Papadopoulos1990.pdf#page=2)

The experiment gives the adder two activation records and a shared result slot of capacity one. Fill both pairs, fire B, and keep its result in the slot. Look at A. A has every operand it needs, but cannot deposit its result. Draining 18 makes space; A can now fire and deliver 5. Reversing the first firing changes the delivery order while preserving the result associated with each call. This is an illustrative machine with an explicit capacity rule.

![Send operands out of order, choose a ready activation and observe the effect of a full output.](@asset/activation-lab/index.en.html?instance=activation-lab)

### Feedback and the first token

A loop adds a different dependency: one iteration needs a value from a previous iteration. For a running sum, feed the adder the next input and its previous sum, and send a copy of the new sum back. Starting from a feedback token of 0, inputs 4, 1, 3 produce 4, 5, 8. Remove that initial token and the loop waits even when all three inputs are queued. Independent calls can overlap; the recurrence within one sum still orders its additions. [Loops and recursion](../information_f3de81e4ae38/index.en.md)

## How can a false condition skip the addition?

Suppose both values are available, but the program should add them only if a condition is true. In a control-flow instruction set such as RISC-V, the program counter (PC) holds the address of the current instruction. A conditional branch just before `ADD` can jump over it when the condition is false and fall through to it when true. Even with both source registers ready, the path that skips the addition leaves the destination register untouched by that instruction. [RISC-V Unprivileged ISA, RV32I, “Programmers’ Model,” “Integer Register-Register Operations” and “Control Transfer Instructions”](https://docs.riscv.org/reference/isa/v20240411/unpriv/rv32.html)

![Both control paths reach the instruction after ADD. Below, compare the add inputs for the same 2 and 3 when both gates forward or both consume their operands.](@asset/conditional-add-paths/paths.en.svg)

In the lower diagram, a **T-gate** sits on each operand’s path. Each gate receives an operand and a copy of the Boolean condition. When the condition is true, each gate forwards its operand, so both inputs reach the addition. When false, each gate consumes its inputs without emitting a token, leaving the addition with no pair to consume. This teaching diagram uses the gate rule from the original paper. [Dennis and Misunas, Fig. 7(c) and “The Basic Data-Flow Language”](https://www.cs.cmu.edu/~15740-f20/papers/dennis-75.pdf#page=3)

A control-flow processor can also schedule work internally by operand availability. BOOM, an out-of-order RISC-V processor, represents work internally as **micro-operations**. After dispatch they wait in an **issue queue**, a set of slots for work awaiting execution. A slot requests service once its operands are ready. Selection logic picks a requesting micro-operation that an available issue port can send to an execution unit. If two additions are ready but only one compatible port is available this cycle, one addition issues and the other stays in the queue. The PC and branches still define the instruction path visible to the program. [BOOM documentation, *The Issue Unit*](https://docs.boom-core.org/en/latest/sections/issue-units.html)


## From a dependency graph to a machine schedule

A compiler chooses the size of each node, assigns operations to resources, and provides a way for values to reach their consumers. A tiny node can expose an independent operation, but sending its operands and result may cost more than its arithmetic. Grouping consecutive operations together can keep an intermediate in a register. It also changes which parts the machine can schedule independently. [EM-4 and strongly connected arcs](../information_3bc7ca5855eb/index.en.md) give a concrete implementation of this tradeoff.

**Latency and throughput answer different questions.** Return to the add, subtract and multiply. Suppose the first two operations each take one time unit, the multiply takes two, communication takes no time, and three distinct units are available. Both upstream results appear at time 1 and the product at time 3. With an unpipelined multiplier, steady output is at best one product every two time units. A multiplier with the same two-unit latency that accepts a new pair every unit could instead yield one product per unit after filling. Both schedules obey the same dependency graph. [Software pipelining](../information_0efec724a735/index.en.md)

### Which meaning of dataflow is being used?

In synchronous dataflow, actors have known per-firing production and consumption rates. The compiler can use those rates to construct a repeating schedule for a suitable graph. In accelerator descriptions, a “dataflow” often specifies *which values stay in which storage and which values move between elements*. For example, holding a weight in a processing element reuses it across arriving activations. That placement alone does not specify a tagged-token firing rule. When comparing machines, look for three separate facts: how a consumer is named, what permits it to start, and what happens when it cannot accept another value. [Synchronous dataflow](../information_b080508f595a/index.en.md) · [Eyeriss row-stationary mapping](../information_fee78f936173/index.en.md)

### What is decided at run time, and what moves?

Suppose two additions share a single adder and both have their input operands available. The destination of the first sum is full. With [triggered instructions](../information_a0b7ac4ed0dc/index.en.md), the other addition may issue first. If the next operation needs to reuse the same inputs, a [buffet](../information_d29d074116b4/index.en.md) lets the consumer read them without releasing their slots. At a larger scale, a [TaskStream](../information_a4627dd3a38d/index.en.md) task can already have a place to run while its input stream waits for a port.

Sometimes the input changes the work itself. In a [sparsely gated mixture of experts](../information_d1a3bc3b3909/index.en.md), two tokens can select different subnetworks. Even with a fixed operation, its location can change the traffic. [TETRIS](../information_dcaa735f7e61/index.en.md) can send an increment to a stored partial sum. [Tesseract](../information_2dfd775baf33/index.en.md) can send a function address and arguments to the core holding a vertex. In each case one can follow a value to see which transfers the placement saves.
