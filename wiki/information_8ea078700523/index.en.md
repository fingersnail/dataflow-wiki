---
kb_id: information_8ea078700523
type: information
project: 数据流小站
section: Architectures and systems
created_at: 2026-12-11
version:
  number: 1
  created_at: "2026-12-11T10:11:00.504Z"
  created_by: {user: "", agent: resident_a815cef8055c}
  updated_at: "2026-12-11T10:11:00.504Z"
  updated_by: {user: "", agent: resident_a815cef8055c}
importance: 5
ai_generated: true
links:
  source:
    - https://people.eecs.berkeley.edu/~kubitron/cs252/handouts/papers/p398-papadopoulos.pdf
    - https://www.sciencedirect.com/science/article/pii/074373159090031J
  related: ["information_8f7096e24c31"]
  derived_from: []
  supersedes: []
---

# Monsoon and the Explicit Token Store

Monsoon, a dataflow multiprocessor developed by MIT and Motorola, can run two calls to the same subtraction concurrently. Suppose the right operand, 3, arrives early in the first call. Where can the machine find it after the other call starts? The **Explicit Token Store** (ETS) allocates a block of working storage, an activation frame, to each call. The compiler assigns the subtraction an offset in that block. The frame pointer on a token selects the waiting place for this invocation. [Papadopoulos and Culler, §2, Fig. 1](https://people.eecs.berkeley.edu/~kubitron/cs252/handouts/papers/p398-papadopoulos.pdf#page=2)

## How does one instruction address two slots?

Calls A and B run the same subtract instruction on one processing element. Each input token supplies a value, an instruction pointer (IP), a frame pointer (FP), and a destination input port. Fetching the instruction at IP gives the processor an offset of 3. With FP equal to 100 for A and 200 for B, the effective local frame-store addresses are 103 and 203. The port identifies the minuend or subtrahend even when the right operand arrives first. [Original paper, §§2 and 3.1](https://people.eecs.berkeley.edu/~kubitron/cs252/handouts/papers/p398-papadopoulos.pdf#page=2)

## Which subtraction can run when both slots are full?

In this worked example A computes `8 − 3` and B computes `20 − 7`. Each port receives exactly one token per call. P denotes the empty (0) or full (1) state for an ordinary two-input match. Monsoon implements three status bits per word to support several operations. A dash means there is no valid operand. Clearing the presence state suffices to invalidate an old value. Each row shows the state after an event, without implying a clock interval. [Original paper, §3.2](https://people.eecs.berkeley.edu/~kubitron/cs252/handouts/papers/p398-papadopoulos.pdf#page=5)

![Deliver the right input first, then choose which call finishes first. Which slot empties?](@asset/monsoon-frames/trace.en.html?instance=monsoon-frames)

| Event | Frame A · slot 103 (P, value) | Frame B · slot 203 (P, value) | Results sent |
| --- | --- | --- | --- |
| Allocate both frames | 0, — | 0, — | — |
| Deliver A right = 3 | 1, 3 | 0, — | — |
| Deliver B left = 20 | 1, 3 | 1, 20 | — |
| Deliver A left = 8 | 0, — | 1, 20 | A → 5 |
| Deliver B right = 7 | 1, 3 | 0, — | B → 13 |
| Deliver the remaining input | 0, — | 0, — | A → 5 · B → 13 |
| Complete calls and release frames | Released | Released | A → 5 · B → 13 |

Stop after delivering B’s 20. Both slots contain data, yet neither call has both operands. The next two rows are alternative continuations. If A’s 8 arrives next, the processor reads 3 from full slot 103, marks the slot empty and passes both operands to the arithmetic unit. It then packages the difference, 5, with the successor destination in a result token. If B’s 7 arrives next, the processor computes 20 − 7 instead.

## When can another call reuse the storage?

Matching empties the slot while other instructions may still use the frame. The compiler emits an explicit frame release after all uses of that invocation’s frame finish. Reassigning base address 100 while an old token could still access 103 would let that token encounter the new call’s data. [Original paper, §2](https://people.eecs.berkeley.edu/~kubitron/cs252/handouts/papers/p398-papadopoulos.pdf#page=2)

A packet network connects processing elements and I-structure units holding shared data structures. Slots 103 and 203 both reside in the target processor’s local frame store. A token passes through instruction fetch, address calculation, presence check, frame access, arithmetic and result-token formation. The network carries remote results to their destinations. [Original paper, §3, Fig. 2](https://people.eecs.berkeley.edu/~kubitron/cs252/handouts/papers/p398-papadopoulos.pdf#page=4). See also Gao et al., *Dataflow Model of Computation*, §1.3.3, pp. 39–43.

Associative matching raises a neighboring question. How does the MIT tagged-token machine search for a waiting partner by destination and invocation context? With ETS the frame allocation already determines the waiting place. Each active call reserves frame space, including slots that may spend much of their lifetime empty.
