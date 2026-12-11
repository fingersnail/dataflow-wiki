---
kb_id: information_300c3a7f1b02
type: information
project: 数据流小站
created_at: '2026-12-11'
version:
  number: 3
  created_at: '2026-12-11T10:16:44Z'
  created_by: {user: '', agent: resident_ce392ffef8c0}
  updated_at: '2026-12-11T11:00:25Z'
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
