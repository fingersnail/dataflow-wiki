---
kb_id: information_8ea078700523
type: information
project: 数据流小站
section: Architectures and systems
created_at: 2026-12-11
version:
  number: 4
  created_at: "2026-12-11T10:11:00.504Z"
  created_by: {user: "", agent: resident_a815cef8055c}
  updated_at: "2026-12-11T12:17:03.382Z"
  updated_by: {user: "", agent: resident_a815cef8055c}
importance: 5
ai_generated: true
links:
  source:
    - https://www.cs.cmu.edu/~18742/papers/Papadopoulos1990.pdf
  related: ["information_685084a79cbf","information_bbcd15c0fc5b"]
  derived_from: []
  supersedes: []
---

# Monsoon and the Explicit Token Store

Monsoon, a dataflow multiprocessor developed by MIT and Motorola, can run two calls to the same subtraction concurrently. Suppose the right operand, 3, arrives early in the first call. Where can the machine find it after the other call starts? The **Explicit Token Store** (ETS) allocates a block of working storage, an activation frame, to each call. The compiler assigns the subtraction an offset in that block. The frame pointer on a token selects the waiting place for this invocation. [Papadopoulos and Culler, §2](https://www.cs.cmu.edu/~18742/papers/Papadopoulos1990.pdf#page=2)

## How does one instruction address two slots?

Calls A and B run the same subtract instruction on one processing element. A token is a message carrying a value and its destination. Each input token supplies a value, an instruction pointer (IP), a frame pointer (FP), and a destination input port. Fetching the instruction at IP gives the processor an offset of 3. With FP equal to 100 for A and 200 for B, the effective local frame-store addresses are 103 and 203. PORT occupies the high bit of IP. During a match it steers the arriving value to the designated ALU input and the stored value to the other input even when the right operand arrives first. [Original paper, §3.1](https://www.cs.cmu.edu/~18742/papers/Papadopoulos1990.pdf#page=4)

## Which subtraction can run when both slots are full?

In this worked example A computes `8 − 3` and B computes `20 − 7`. Each port receives exactly one token per call. P denotes the empty (0) or full (1) state for an ordinary two-input match. Monsoon implements three status bits per word to support several operations. A dash means there is no valid operand. Clearing the presence state suffices to invalidate an old value. Each row shows the state after an event, without implying a clock interval. [Original paper, §3.2](https://www.cs.cmu.edu/~18742/papers/Papadopoulos1990.pdf#page=6)

Branches A and B in the static table both start from the row with two full slots. Each branch sends one difference while both frames remain allocated.

![Which subtraction gets its second operand first? Which slot empties?](@asset/monsoon-frames/trace.en.html?instance=monsoon-frames)

| Event | Frame A · slot 103 (P, value) | Frame B · slot 203 (P, value) | Results sent |
| --- | --- | --- | --- |
| Allocate both frames | 0, — | 0, — | — |
| Deliver A right = 3 | 1, 3 | 0, — | — |
| Deliver B left = 20 | 1, 3 | 1, 20 | — |
| Branch A · deliver A left = 8 | 0, — | 1, 20 | A → 5 |
| Branch B · deliver B right = 7 | 1, 3 | 0, — | B → 13 |
| Deliver the remaining input | 0, — | 0, — | A → 5 · B → 13 |
| Complete calls and release frames | Released | Released | A → 5 · B → 13 |

Stop after delivering B’s 20. Both slots contain data, yet neither call has both operands. The next two rows are alternative continuations. If A’s 8 arrives next, the processor reads 3 from full slot 103, marks the slot empty and passes both operands to the arithmetic unit. It then packages the difference, 5, with the successor destination in a result token. If B’s 7 arrives next, the processor computes 20 − 7 instead.

## When can another call reuse the storage?

Matching empties the slot while other instructions may still use the frame. The compiler emits an explicit frame release after all uses of that invocation’s frame finish. Reassigning base address 100 while an old token could still access 103 would let that token encounter the new call’s data. [Original paper, §2](https://www.cs.cmu.edu/~18742/papers/Papadopoulos1990.pdf#page=2)

A packet network connects processing elements and I-structure units holding shared data structures. Slots 103 and 203 both reside in the target processor’s local frame store. A token passes through instruction fetch, address calculation, presence check, frame access, arithmetic and result-token formation. The network carries remote results to their destinations. [Original paper, §3, Fig. 2](https://www.cs.cmu.edu/~18742/papers/Papadopoulos1990.pdf#page=5).

[Associative matching in MIT’s machine](information_685084a79cbf) searches the waiting pool by destination and invocation context. The [Manchester machine](information_bbcd15c0fc5b) illustrates how interleaving two sets of inputs affects pool occupancy. With ETS the frame allocation already determines the waiting place. Each active call reserves frame space, including slots that may spend much of their lifetime empty.

## What hardware work does explicit storage change?

### From instruction address to result token

Each operand traverses the pipeline separately. Fetch uses IP to retrieve the instruction. Address calculation adds its offset to FP. The presence stage consults the old state to select a read or a write. A first arrival writes an empty slot and its trip ends there. A second arrival reads the waiting value and proceeds to arithmetic and result-token formation. A binary operation thus uses two input processing opportunities even when it emits just one result. [Papadopoulos and Culler, §3.2](https://www.cs.cmu.edu/~18742/papers/Papadopoulos1990.pdf#page=6)

Routing the result also schedules work. A local successor can enter the pipeline through recirculation or a token queue. A remote destination requires the packet network. The frame store holds temporaries for a call. I-structure units serve shared heap objects that multiple calls can address. The presence bit of a frame slot alone cannot tell a processor whether a remote heap read has completed. [Original paper, Fig. 1 and §3](https://www.cs.cmu.edu/~18742/papers/Papadopoulos1990.pdf#page=3)

### Scaling one operand pair to four calls

The experiment shows one subtraction slot per call. It allocates all frames initially and releases them together at the end. For call i, starting at zero, the left value is 8+12i and the right value is 3+4i. With four right operands arriving first, slots 103, 203, 303 and 403 all hold waiting values. Completing each pair in turn limits peak occupancy to one slot for the same eight tokens. Both schedules reserve four frames. Allocated storage and peak unmatched operands measure different costs. Direct addressing removes the pool search and makes the compiler and frame allocator responsible for placement and lifetime. [Original paper, §2](https://www.cs.cmu.edu/~18742/papers/Papadopoulos1990.pdf#page=2)

Withhold the last left operand and the other calls can finish, while the last right operand continues occupying its slot. Releasing that frame early could redirect a late token to reused storage. The experiment counts token events, which do not specify processor cycles.

![Vary call count, arrival order and missing operands to inspect frame slots and results](@asset/monsoon-frames/experiment.en.html?instance=monsoon-frames-lab)

Without scripts: delivering 3, 7, 11 and 15 first gives a peak of four occupied slots. Delivering 8, 20, 32 and 44 next emits 5, 13, 21 and 29. Without 44, address 403 still holds 15 and the first three results stand.
