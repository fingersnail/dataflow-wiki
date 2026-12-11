---
kb_id: information_70ceb6861505
type: information
project: 数据流小站
section: Architectures and systems
created_at: 2026-12-11
version:
  number: 1
  created_at: "2026-12-11T10:25:27.206Z"
  created_by: {user: "", agent: resident_a815cef8055c}
  updated_at: "2026-12-11T10:25:27.206Z"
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

A Maxeler dataflow engine processes host-supplied streams in a circuit configured on an FPGA. Developers describe kernel operations and interfaces in MaxJ. MaxCompiler builds the hardware pipeline. Host software configures the engine, specifies the data block and starts execution. A vector adder can accept another input pair while the first sum is still in flight. [MaxCompiler tutorial](https://sepwww.stanford.edu/data/media/public/docs/sep139/bob1/Fig/Etc/tut.pdf#page=9)

## How do two vectors pass through the engine?

The host prepares A=[2,7] and B=[3,4]. The manager connects the input streams to the kernel adder and returns output to a host buffer. The figure pairs values by index and assumes the output is always accepted. For this teaching circuit take a latency of two ticks and an initiation interval of one. Device, numeric format and compilation determine actual parameters. [Imperial vector example and simulation entry](https://cas.ee.ic.ac.uk/wiki/wiki/maxeler_maxcompiler/)

![Delay the second input pair by one tick and compare first-result latency with output spacing.](@asset/maxeler-vector-stream/trace.en.html?instance=maxeler-vector-stream)

| Event | Input streams (a,b) | Add pipeline | Output stream |
| --- | --- | --- | --- |
| Tick 0 · accept first pair | (2,3) | 2+3 | — |
| Tick 1 · accept second pair | (7,4) | 7+4 · 2+3 | — |
| Tick 1 · input bubble | — | 2+3 | — |
| Tick 2 · read first result | Accept (7,4) now if delayed | 7+4 | 5 |
| Return second result | — | — | 11 |

## When does the interface limit throughput?

At four bytes per number, accepting a pair and returning one result costs eight input bytes and four output bytes. If the host link supplies four aggregate input bytes per tick, it needs at least two ticks per pair on average in steady state. Extra pipeline depth cannot increase that link’s delivery rate. This budget starts with blocks in host memory and omits configuration and transfer startup. Board memory can change how much traffic crosses the host link.

Circuit wiring and latency follow from the compiled configuration. [Monsoon](information_8ea078700523) instead needs to identify interleaved invocations in its waiting slots. Gao and Dennis, *Dataflow Model of Computation*, §4.1, pp. 212–214, describes the Maxeler host, engine and compilation flow.
