---
kb_id: information_1b8d03dfd49c
type: information
project: 数据流小站
section: Architectures and systems
created_at: 2026-12-11
version:
  number: 4
  created_at: "2026-12-11T10:14:27.084Z"
  created_by: {user: "", agent: resident_a815cef8055c}
  updated_at: "2026-12-11T12:21:09.460Z"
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

L7 and S7 denote the load and store in wave 7. L8 and S8 belong to wave 8. All requests of a dynamic wave go to its assigned store buffer. When wave 7’s buffer finishes its last operation, S7, it signals wave 8’s buffer to proceed. Both L8 and that signal must arrive before the buffer can service L8. Paths A and B in the table are alternatives from the state where L7 has read 2. Follow either one to the join row. [Prototype buffer assignment and signaling, §4](https://cseweb.ucsd.edu/~swanson/papers/Micro2003WaveScalar.pdf#page=6)

![Deliver the next iteration’s load before this iteration’s store. Predict the load result.](@asset/wave-memory-order/trace.en.html?instance=wave-memory-order)

| Event | Arrived, pending | Memory x | Values read |
| --- | --- | --- | --- |
| Enter wave 7 | — | 2 | — |
| Service L7 | — | 2 | L7=2 |
| Path A · deliver L8 first | L8 | 2 | L7=2 |
| Path B · deliver S7 first and store 3 | — | 3 | L7=2 |
| Join · supply S7 on A or L8 on B, then service L8 | — | 3 | L7=2 · L8=3 |
| Service S8 | — | 4 | L7=2 · L8=3 |

## Was the store skipped, or is its request late?

Consider a separate single-wave example with x initially 2. Load A executes first. A branch either executes store S (write x=9) or skips it. Both paths join at load J. With no memory operation on the skip edge, A’s successor could be S or J, and J’s predecessor could be S or A. Both facing fields are `?`. Even with A and J present, the buffer cannot tell whether S was skipped.

The compiler inserts a MEMORY-NOP (N) on the skip edge. It sends an ordering request and neither reads nor writes x. Triples show (predecessor, current, successor) sequence numbers. A dash marks a wave boundary. The numbers are local to this example. [Swanson et al., §3, Fig. 2](https://cseweb.ucsd.edu/~swanson/papers/Micro2003WaveScalar.pdf#page=5)

```text
          A (—,0,?)
           ↙     ↘
   S (0,1,3)     N (0,2,3)
           ↘     ↙
          J (?,3,—)
```

Let J’s request arrive before the request on either branch. With only A and J present the buffer holds J. If N arrives next, its predecessor 0 confirms A→N and its successor 3 confirms N→J. The chain `0→2→3` legitimately skips number 1, and J reads 2. If S arrives instead, the buffer confirms `0→1→3`, S stores 9, and J reads 9.

![Let J arrive early and deliver the request on the chosen branch. Which field proves adjacency, and does x change?](@asset/wave-memory-order/branch.en.html?instance=wave-branch)

A [TRIPS](information_1a7acc1e6979) block boundary determines when a group of register writes and stores commits. The WaveScalar wave number here identifies the dynamic instance and helps determine whether an earlier memory access is missing. WaveCache is the proposed processor for this ISA.

## From dynamic instruction instances to ordered memory

### What reuse does a wave tag support?

WaveScalar places graph instructions on processing elements for repeated execution. One static load can have several dynamic instances. Wave numbers on values distinguish operands from different iterations. Arithmetic waits for the data of its instance. Shared mutable memory poses a separate problem: a load with a known address and wave number may still follow an outstanding store. The order of reads and writes to the same location is observable and cannot be chosen by network arrival order. [Swanson et al., §§2–4](https://cseweb.ucsd.edu/~swanson/papers/Micro2003WaveScalar.pdf#page=5)

### What evidence allows a store buffer to advance?

Within a wave, requests carry ordering annotations. Consecutive numbers need not all execute because a branch can skip an access. The buffer needs evidence that no required operation between two received requests is still missing. When neither endpoint establishes the link, the compiler can insert a MEMORY-NOP on the path. This costs a request without reading or writing x. Across waves the next buffer also needs the previous wave’s completion notification. Early arrivals occupy buffering, and a missing predecessor can delay younger waves despite completed arithmetic elsewhere. [Original paper, Figs. 2 and 3](https://cseweb.ucsd.edu/~swanson/papers/Micro2003WaveScalar.pdf#page=5)

The experiment unrolls a single-threaded loop starting at 2 with no other writers and one load and store per wave. Young loads have known addresses; each store value must be computed from the value actually read in its own wave. Changing arrival order can accumulate multiple pending requests. Events carry no assigned memory latency.

![Deliver memory requests ahead of a missing predecessor](@asset/wave-memory-order/experiment.en.html?instance=wave-memory-order-lab)

Without scripts: With three waves and increment 2, L2 and L1 may wait first. L0 reads 2, S0 writes 4 and L1 reads 4. S1 writes 6, L2 reads 6 and S2 writes 8. In-order arrivals give the same reads without queued young loads.
