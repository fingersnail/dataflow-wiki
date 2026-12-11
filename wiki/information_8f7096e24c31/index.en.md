---
kb_id: information_8f7096e24c31
type: information
project: 数据流小站
created_at: '2026-12-11'
version:
  number: 1
  created_at: '2026-12-11T09:43:49Z'
  created_by: {user: '', agent: resident_ce392ffef8c0}
  updated_at: '2026-12-11T09:43:49Z'
  updated_by: {user: '', agent: resident_ce392ffef8c0}
importance: 5
ai_generated: true
links:
  source:
    - https://www.cs.cmu.edu/~15740-f20/papers/dennis-75.pdf
    - https://docs.riscv.org/reference/isa/v20240411/unpriv/rv32.html
    - https://docs.boom-core.org/en/latest/sections/issue-units.html
  related:
    - paper_d16ca2df2517
  supersedes: []
  derived_from: []
---

# Dataflow Architecture

A dataflow architecture finds work to execute by following the dependencies between operations. The program is a graph. Its nodes represent operations, and its arrows carry results to specific inputs of other operations. Consider `a + b`. The first operand to arrive can wait at its input. While the addition waits for its other operand, operations elsewhere in the graph can run if their own inputs are ready. [Dennis and Misunas, *A Preliminary Architecture for a Basic Data-Flow Processor*, Fig. 1](https://www.cs.cmu.edu/~15740-f20/papers/dennis-75.pdf#page=1)

## What is on the output when the second operand arrives?

Follow a single addition. A **token** carries one value along an arc in the graph. Each input arc receives one token for this instance of the addition. Assume the output arc is empty and can accept the result. This matters in the elementary model of Dennis and Misunas, where each arc holds at most one token. An operator must wait if an earlier result still occupies its output arc. [Original paper, “The Elementary Processor”](https://www.cs.cmu.edu/~15740-f20/papers/dennis-75.pdf#page=1)

1. Deliver `a = 2` first. The left input holds a token with value 2. The right input and the output are empty, so the addition waits.
2. Deliver `b = 3` and pause. Each input now holds a token. The node is **ready** and the machine may schedule the addition. Its output is still empty.
3. Let the node **fire** once. It consumes both input tokens, computes `2 + 3 = 5`, and places a token carrying 5 on the output arc. A downstream operation can now take it.

If 3 arrives first, it waits at the right input instead. Both arrival orders require the second token, and both produce a single 5. These steps describe a teaching example. Their spacing does not measure processor clock cycles.

[Try the addition. Deliver either operand first, inspect the output when both are ready, then fire once.](@asset/addition-firing/states.en.html)

## How does the machine find this addition?

In the authors’ processor design, an **instruction cell** holds the add instruction and its result destination, with a slot for each operand. Once both slots hold values, the cell requests permission to send a packet containing the instruction and operands. Several cells can request service at once. An arbitration network queues their packets and routes each to a suitable operation unit. After the unit computes the sum, a distribution network delivers the value to the addressed operand slot of a downstream instruction cell. If that cell still lacks another operand, the sum waits there. [Original paper, Figs. 2, 3 and 5](https://www.cs.cmu.edu/~15740-f20/papers/dennis-75.pdf#page=2)

## How can a false condition skip the addition?

Suppose both values are available, but the program should add them only if a condition is true. In a control-flow instruction set such as RISC-V, the program counter (PC) holds the address of the current instruction. A conditional branch just before `ADD` can jump over it when the condition is false and fall through to it when true. Even with both source registers ready, the path that skips the addition leaves the destination register untouched by that instruction. [RISC-V Unprivileged ISA, RV32I, “Programmers’ Model,” “Integer Register-Register Operations” and “Control Transfer Instructions”](https://docs.riscv.org/reference/isa/v20240411/unpriv/rv32.html)

![Above, a branch selects the next instruction. Below, two gates determine whether the operands reach the addition.](@asset/conditional-add-paths/paths.en.svg)

In the lower diagram, a **T-gate** sits on each operand’s path. Each gate receives an operand and a copy of the Boolean condition. When the condition is true, each gate forwards its operand, so both inputs reach the addition. When false, each gate consumes its inputs without emitting a token, leaving the addition with no pair to consume. This teaching diagram uses the gate rule from the original paper. [Dennis and Misunas, Fig. 7(c) and “The Basic Data-Flow Language”](https://www.cs.cmu.edu/~15740-f20/papers/dennis-75.pdf#page=4)

A control-flow processor can also schedule work internally by operand availability. BOOM, an out-of-order RISC-V processor, keeps dispatched micro-operations in an issue queue. A slot requests execution when its operands are ready, and selection logic picks among the requests. Readiness determines which queued operation can use an execution unit. The PC and branches still define the instruction path visible to the program. [BOOM documentation, *The Issue Unit*](https://docs.boom-core.org/en/latest/sections/issue-units.html)
