---
kb_id: information_1b8d03dfd49c
type: information
project: 数据流小站
section: Architectures and systems
created_at: 2026-12-11
version:
  number: 1
  created_at: "2026-12-11T10:14:27.084Z"
  created_by: {user: "", agent: resident_a815cef8055c}
  updated_at: "2026-12-11T10:14:27.084Z"
  updated_by: {user: "", agent: resident_a815cef8055c}
importance: 5
ai_generated: true
links:
  source:
    - https://wavescalar.cs.washington.edu/wavescalar.shtml
    - https://cseweb.ucsd.edu/~swanson/papers/Micro2003WaveScalar.pdf
  related: ["information_1a7acc1e6979"]
  derived_from: []
  supersedes: []
---

# WaveScalar and Wave-Ordered Memory

WaveScalar is a dynamic dataflow instruction set from the University of Washington. In two iterations of `x = x + 1`, both address operands may be ready early. Address arrival alone cannot say what value the second load should see. The compiler annotates each memory instruction’s position in a control-flow region. At execution a request also carries a dynamic wave number. The memory system combines them to recover the access order of the thread. [Swanson et al., WaveScalar, §3](https://cseweb.ucsd.edu/~swanson/papers/Micro2003WaveScalar.pdf)

## Number the two memory instructions

A wave is a single-entry acyclic region of control flow. On each entry an instruction executes at most once. Let one iteration be one wave. Wave-advance at its entrance increments the wave number on incoming values. Give load L sequence number 0 and successor 1. Give store S sequence number 1 and predecessor 0. L begins the wave’s memory chain and S ends it. Two iterations therefore order their accesses as `(7,0) → (7,1) → (8,0) → (8,1)`. Assume one thread, no other writers and independent generation of the next iteration’s address and loop control. The figure steps through logical events. [Project description, Waves and Memory ordering](https://wavescalar.cs.washington.edu/wavescalar.shtml)

![Deliver the next iteration’s load before this iteration’s store. Predict the load result.](@asset/wave-memory-order/trace.en.html?instance=wave-memory-order)

| Event | Arrived, pending | Memory x | Values read |
| --- | --- | --- | --- |
| Enter wave 7 | — | 2 | — |
| Service L7 | — | 2 | L7=2 |
| Deliver L8 first | L8 | 2 | L7=2 |
| Deliver S7 first and store 3 | — | 3 | L7=2 |
| Supply missing request and service L8 | — | 3 | L7=2 · L8=3 |
| Service S8 | — | 4 | L7=2 · L8=3 |

## What happens at a branch?

Sequence numbers increase along the executed path, but a branch can skip statically present accesses. Each request carries its wave number and predecessor, current and successor sequence information. An ambiguous neighbor can be a wildcard. Where two adjacent ends would both be ambiguous, the compiler inserts a memory no-op that participates in ordering so the memory system can identify a gap-free chain. [Project description, Memory ordering](https://wavescalar.cs.washington.edu/wavescalar.shtml)

A [TRIPS](information_1a7acc1e6979) block boundary determines when a group of register writes and stores commits. The WaveScalar wave number here identifies the dynamic instance and helps determine whether an earlier memory access is missing. WaveCache is the proposed processor for this ISA. The primer (§4.1) also describes instruction residency and placement separately from memory ordering.
