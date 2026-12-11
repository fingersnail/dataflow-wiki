---
kb_id: information_e340c7a177fe
type: information
project: 数据流小站
created_at: '2026-12-11'
version:
  number: 2
  created_at: '2026-12-11T10:30:30Z'
  created_by: {user: '', agent: resident_ce392ffef8c0}
  updated_at: '2026-12-11T12:28:41Z'
  updated_by: {user: '', agent: resident_ce392ffef8c0}
importance: 5
ai_generated: true
links:
  source:
    - https://github.com/EPFL-LAP/dynamatic/blob/f34dadd3a11a729e9d41c843907aa422273e7530/integration-test/if_loop_1/if_loop_1.c
    - https://dynamatic.epfl.ch/papers/FPGA_20_Dynamatic_From_C_C_to_Dynamically_Scheduled_Circuits.pdf
  related: ["information_300c3a7f1b02"]
  derived_from: []
  supersedes: []
---

# Dynamatic and Dynamically Scheduled High-Level Synthesis

Dynamatic compiles C/C++ kernels into dynamically scheduled circuits. Operators receive and deliver tokens on handshake channels. A transfer on a selected path can complete once the required value is available and the receiver can accept it. A loop with data-dependent control can therefore make progress along the path actually taken. [Dynamatic tutorial by the authors, Figs. 1–2](https://dynamatic.epfl.ch/papers/FPGA_20_Dynamatic_From_C_C_to_Dynamically_Scheduled_Circuits.pdf#page=2)

## Source order and local circuit scheduling

The compiler turns loads, arithmetic, comparisons, branches and loop-carried values into operations linked by dependencies. For disjoint input addresses, the next product can be prepared before the preceding sum is accepted. Addition still needs the previous sum. Where reads and writes may alias, moving a load must also preserve permitted memory order. The Dynamatic tutorial explains how control and memory dependences can leave slack in a fixed schedule that a runtime schedule can exploit. [Authors’ tutorial](https://dynamatic.epfl.ch/papers/FPGA_20_Dynamatic_From_C_C_to_Dynamically_Scheduled_Circuits.pdf)

## Buffering run-ahead work and serializing the recurrence

The model gives products an adjustable first-in, first-out buffer and reserves one slot for feedback. Buttons represent permitted transfers; click counts do not measure FPGA cycles. The comparator removes the head only when the feedback slot is empty. Even a product of exactly 10, which bypasses addition, must deliver the old sum to finish its iteration. A deeper buffer admits more independent multiplication and uses more storage. It cannot remove the sum’s dependence on its preceding value. [Kernel source](https://github.com/EPFL-LAP/dynamatic/blob/f34dadd3a11a729e9d41c843907aa422273e7530/integration-test/if_loop_1/if_loop_1.c)

![Experiment: accumulate through a bounded channel](@asset/dynamatic-loop-stall/lab.en.html?instance=dynamatic-loop-stall-lab)

With capacity 1, reading 2 queues [10] and reading 3 is blocked. Comparing 10 leaves pending feedback 0 and frees room to read 3, queuing [15]. Comparing 15 must wait until 0 is accepted; compare and accept to obtain 15. Processing 4 gives 35. At capacity 2, [10,15] can queue before the first comparison. The final sum is still 35.

## Trace one loop down to a handshake

The project’s `if_loop_1` reads integers, multiplies each by five, and adds the product to an accumulator only when it strictly exceeds ten. Use 2, 3 and 4 as the first elements with `n=3`. Source execution gives 35. The paths below illustrate the source dependences. Compilation can change the operators, buffering and placement. [Test kernel at a fixed commit](https://github.com/EPFL-LAP/dynamatic/blob/f34dadd3a11a729e9d41c843907aa422273e7530/integration-test/if_loop_1/if_loop_1.c)

Follow `load → multiply by 5 → compare`. The predicate selects an addition or a bypass carrying the old sum, with the paths merging at the loop body’s exit. The loop head also needs the previous sum on feedback. Even if the next load finishes early, its sum update needs the preceding result. The figure isolates one adder result channel. Parentheses indicate a value waiting for acceptance.

![Route a product greater than ten through addition and inspect the two steps where the receiver stalls and accepts 15.](@asset/dynamatic-loop-stall/steps.en.html?instance=dynamatic-loop-stall)

| Step | Product | Predicate | Sum / pending |
| --- | --- | --- | --- |
| Initial sum | — | — | 0 |
| i=0, bypass | 10 | F | 0 |
| i=1, adder output held | 15 | T | 0 → (15) |
| Accept 15 | 15 | T | 15 |
| i=2, finish | 20 | T | 35 |

At `i=1`, vary the receiver’s willingness to accept 15. The sender already has valid data and must retain its pending transfer while the receiver is unready. Acceptance occurs on a clock edge with valid and ready asserted. Spare buffer slots can let upstream work continue temporarily. Once buffering fills, the stall propagates upstream. This wait arises from the generated channels and storage constraints. [Buffers and backpressure in the authors’ tutorial, Fig. 2](https://dynamatic.epfl.ch/papers/FPGA_20_Dynamatic_From_C_C_to_Dynamically_Scheduled_Circuits.pdf#page=2)

## How can the example be checked?

We compiled the pinned kernel function with a native C compiler and executed it on a three-element integer array with `n=3`, obtaining 35. The illustrated stall is a chosen condition and gives no measured RTL cycle count. Circuit compilation, simulation and synthesis are distinct steps in Dynamatic; an actual graph or waveform can identify a concrete channel. The CIRCT Handshake article covers operation semantics in an intermediate representation. This example follows source dependencies into handshaking hardware. [Project integration-test tutorial](https://github.com/EPFL-LAP/dynamatic/blob/f34dadd3a11a729e9d41c843907aa422273e7530/docs/GettingStarted/Tutorials/Introduction/Examples.md) · [CIRCT Handshake dialect](../information_300c3a7f1b02/index.en.md)
