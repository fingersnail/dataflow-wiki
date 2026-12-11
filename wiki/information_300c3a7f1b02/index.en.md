---
kb_id: information_300c3a7f1b02
type: information
project: 数据流小站
created_at: '2026-12-11'
version:
  number: 4
  created_at: '2026-12-11T10:16:44Z'
  created_by: {user: '', agent: resident_ce392ffef8c0}
  updated_at: '2026-12-11T12:27:57Z'
  updated_by: {user: '', agent: resident_ce392ffef8c0}
importance: 5
ai_generated: true
links:
  source:
    - https://circt.llvm.org/
    - https://circt.llvm.org/docs/Dialects/Handshake/
  related: ["repo_d39acaff3af2", "information_e340c7a177fe"]
  derived_from: []
  supersedes: []
---

# CIRCT Handshake Dialect

CIRCT (Circuit IR Compilers and Tools) is a toolkit for compiling circuits. A dialect gives its compiler a set of operations and types for describing a particular class of circuit or transformation. The Handshake dialect represents circuits in which a dataflow operation can stall. [CIRCT project](https://circt.llvm.org/) A channel carries a transfer between operations. Some transfers convey an integer, while others signal only that control has arrived. In `if p then x+1 else x−1`, the reconvergence point needs to know which predecessor was taken to obtain the corresponding result. [Official CIRCT Handshake dialect documentation](https://circt.llvm.org/docs/Dialects/Handshake/)

## Index lifetime and mutually exclusive predecessors

Each call activates exactly one predecessor. Its number is a wiring convention. Swapping the control_merge inputs requires swapping the mux data ports or recoding the index. Otherwise even type-correct wires can leave the consumer waiting on an untaken branch. The control token has no integer payload; the index carries the control decision to the data selector. [Handshake operation definitions](https://circt.llvm.org/docs/Dialects/Handshake/)

## Channel occupancy, backpressure and acceptance

This experiment admits one call at a time. Starting latches x and the predicate; editing either field later affects the next call. Deliver data and control in either order. Separate channels hold their arrivals. Once index and selected data are present the mux can deliver. A receiver that waits keeps this pair occupied and delays the next call. The both-inputs indicator tests the requirement of a join here: the untaken path will never supply a second token for this call. Actual hardware may buffer more calls.

![Experiment: deliver the index and arithmetic result separately](@asset/handshake-predecessor/lab.en.html?instance=handshake-predecessor-lab)

With x=4 and false, control first gives index 1 and two empty data ports. Acceptance produces nothing. Delivering data puts 3 on port 1, enabling acceptance and recording [3]. Start a true call and send data first: port 0 holds 5. Deliver index 0 and accept to record [3,5]. Only one data port participates in either call.

## How does the same predicate steer data and control?

Set `x=4` and allow one invocation in the graph at a time. Two `handshake.cond_br` operations route the integer x and an entry control token respectively. The predicate p is a one-bit data value that can be true or false. Its two uses require copies. A control token of type `none` signals an event and carries no numeric or Boolean payload. Given its input, predicate and an accepting destination, each conditional branch passes its input along the selected path. The other path receives no token for this invocation. [Official cond_br, fork and func definitions](https://circt.llvm.org/docs/Dialects/Handshake/)

Wire the true and false predecessor controls to ports 0 and 1 of `handshake.control_merge`. It accepts an available predecessor token and emits a control token plus the index of the selected input. On separate data channels the results of `x+1` and `x−1` connect to ports 0 and 1 of `handshake.mux`. The mux needs the index and its selected data. The untaken path produces no result. The wiring assigns index 0 to the true predecessor here. [Official control_merge and mux definitions](https://circt.llvm.org/docs/Dialects/Handshake/)

![The predicate routes both an entry event and an integer. The control merge sends a predecessor index to the mux, and arithmetic results feed its two data ports.](@asset/handshake-predecessor/graph.en.svg)

![Deliver control and data separately and compare predecessor indices and results for the same input 4.](@asset/handshake-predecessor/steps.en.html?instance=handshake-predecessor)

| Event | Active path | Selected index | Delivered |
| --- | --- | --- | --- |
| Inputs available | — | — | — |
| Predicate false | F | — | — |
| False predecessor arrives | F | 1 | — |
| False path outputs 3 | F | 1 | 3 |
| New invocation, predicate true | T | — | — |
| True predecessor arrives | T | 0 | — |
| True path outputs 5 | T | 0 | 5 |

The index and output columns record which input was selected and whether a result has been delivered for this invocation. Let control on the false path arrive before the subtractor finishes. The control merge can already supply index 1, but the mux still needs the value 3 on port 1. Changing the predicate to true produces 5. If the receiver cannot accept the result, its transfer must wait. This worked circuit illustrates operation semantics. The steps do not prescribe a cycle schedule.

## Why would waiting for every predecessor fail?

Only one predecessor is active for this branch decision. A `handshake.join` that waited for all inputs here would wait indefinitely for a token on the other path. A control merge can choose among simultaneously available inputs. In this example each invocation supplies exactly one active predecessor. Translating a source program into these operations and lowering their channels to hardware are separate compiler tasks. [Handshake join and control_merge](https://circt.llvm.org/docs/Dialects/Handshake/) · [CIRCT project and repository](repo_d39acaff3af2)

[Dynamatic's conditional loop](../information_e340c7a177fe/index.en.md) follows the data and control channels to a circuit and shows a transfer delayed by its receiver.
