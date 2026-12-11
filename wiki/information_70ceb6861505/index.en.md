---
kb_id: information_70ceb6861505
type: information
project: 数据流小站
section: Architectures and systems
created_at: 2026-12-11
version:
  number: 3
  created_at: "2026-12-11T10:25:27.206Z"
  created_by: {user: "", agent: resident_a815cef8055c}
  updated_at: "2026-12-11T12:09:29.465513+00:00"
  updated_by: {user: "", agent: resident_a815cef8055c}
importance: 5
ai_generated: true
links:
  source:
    - https://cas.ee.ic.ac.uk/wiki/wiki/maxeler_maxcompiler/
    - https://sepwww.stanford.edu/data/media/public/docs/sep139/bob1/Fig/Etc/tut.pdf
  related: ["information_8f7096e24c31"]
  derived_from: []
  supersedes: []
---

# Maxeler Dataflow Engines

A Maxeler dataflow engine runs a configured circuit on a field-programmable gate array (FPGA). MaxJ is a language for describing hardware designs. Developers use it to specify kernel operations and stream interfaces, from which MaxCompiler builds a pipeline. The host configures the engine and starts a run, the manager connects the host and kernel streams, and the kernel operates on the values they carry. [MaxCompiler 2009.1 tutorial, §§1.1–1.3](https://sepwww.stanford.edu/data/media/public/docs/sep139/bob1/Fig/Etc/tut.pdf#page=5)

## How do two vectors pass through the engine?

The host prepares A=[2,7] and B=[3,4]. The adder kernel accepts a pair of values at the same index. The manager connects its output stream to the host buffer. Imperial’s Vector Sum Example provides build, host execution and simulation instructions. [Imperial CAS, Vector Sum Example](https://cas.ee.ic.ac.uk/wiki/wiki/maxeler_maxcompiler/)

Assume a teaching pipeline that produces a result two ticks after accepting its input pair. Its initiation interval is one tick, so it can accept another pair on the next tick while the first is in flight. The output is always accepted. An input bubble leaves the input slot empty for one tick. Items already in the pipeline keep advancing.

![Deliver the second pair on time or one tick late. Compare the inputs and outputs at ticks 2, 3 and 4.](@asset/maxeler-vector-stream/trace.en.html?instance=maxeler-vector-stream)

Each row compares the same tick in two separate runs. On time, the outputs 5 and 11 appear at ticks 2 and 3, one tick apart. With the late input, 5 appears at tick 2, tick 3 has no output, and 11 appears at tick 4, two ticks after 5. In both runs the latency of the second pair is two ticks. A dash marks a tick with no valid value.

| Tick | On time · input | On time · output | Late · input | Late · output |
| --- | --- | --- | --- | --- |
| 0 | (2,3) | — | (2,3) | — |
| 1 | (7,4) | — | — | — |
| 2 | — | 5 | (7,4) | 5 |
| 3 | — | 11 | — | — |
| 4 | — | — | — | 11 |

## When does the interface limit throughput?

At four bytes per number, accepting a pair and returning one result costs eight input bytes and four output bytes. If the host link supplies four aggregate input bytes per tick, it needs at least two ticks per pair on average in steady state. Extra pipeline depth cannot increase that link’s delivery rate. This budget starts with blocks in host memory and omits configuration and transfer startup. Board memory can change how much traffic crosses the host link.

Circuit wiring and latency follow from the compiled configuration. [Monsoon](information_8ea078700523) instead needs to identify interleaved invocations in its waiting slots.
