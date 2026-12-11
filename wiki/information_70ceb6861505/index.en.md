---
kb_id: information_70ceb6861505
type: information
project: 数据流小站
section: Architectures and systems
created_at: 2026-12-11
version:
  number: 4
  created_at: "2026-12-11T10:25:27.206Z"
  created_by: {user: "", agent: resident_a815cef8055c}
  updated_at: "2026-12-11T12:27:11.574Z"
  updated_by: {user: "", agent: resident_a815cef8055c}
importance: 5
ai_generated: true
links:
  source:
    - https://sepwww.stanford.edu/data/media/public/docs/sep139/bob1/Fig/Etc/tut.pdf
  related: ["information_8f7096e24c31"]
  derived_from: []
  supersedes: []
---

# Maxeler Dataflow Engines

A Maxeler dataflow engine runs a configured circuit on a field-programmable gate array (FPGA). MaxJ is a language for describing hardware designs. Developers use it to specify kernel operations and stream interfaces, from which MaxCompiler builds a pipeline. The host configures the engine and starts a run, the manager connects the host and kernel streams, and the kernel operates on the values they carry. [MaxCompiler 2009.1 tutorial, §§1.1–1.3](https://sepwww.stanford.edu/data/media/public/docs/sep139/bob1/Fig/Etc/tut.pdf#page=5)

[Illustrated article with static diagrams and step-by-step examples](index.en.html)

The tick diagram varies when the host supplies its second pair and keeps the output accepting results. The experiment below can also stall the output. Its global-stall rule makes each occupied stage retain its value.

![Trace the host streams to the kernel ports. Which pair holds the final stage during a stall?](@asset/maxeler-vector-stream/wiring.en.svg)

 [MaxCompiler 2009.1 §§1.1–1.3, Fig. 1](https://sepwww.stanford.edu/data/media/public/docs/sep139/bob1/Fig/Etc/tut.pdf#page=5)

## How do two vectors pass through the engine?

The host prepares A=[2,7] and B=[3,4]. The adder kernel accepts a pair of values at the same index. The manager connects its output stream to the host buffer. The MaxCompiler 2009.1 tutorial supplies a runnable pass-through example. In its Makefile, `make sim` compiles the Java classes and runs PassThroughSimRunner. The `make hw` target builds the FPGA configuration and links the host executable. The vector sum below uses an assumed two-tick latency. [MaxCompiler 2009.1, Listing 5](https://sepwww.stanford.edu/data/media/public/docs/sep139/bob1/Fig/Etc/tut.pdf#page=15)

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

## Configuring a circuit and repeatedly streaming data

### What state belongs to host, manager and kernel?

The host supplies addresses, lengths and data, launches the configured accelerator and receives results. The manager connects kernel ports to host streams or board memory. The kernel graph becomes parallel arithmetic and registers holding intermediate values. Scheduling appears in the compiled timing and in successful stream transfers. Changing the computation graph may require rebuilding its configuration. Changing input values usually needs another transfer. Compared with searching for tagged partners at run time, this arrangement exploits regular stream order for throughput under continuous supply. [MaxCompiler tutorial, §§1.1–1.3](https://sepwww.stanford.edu/data/media/public/docs/sep139/bob1/Fig/Etc/tut.pdf#page=5)

### An input bubble versus output backpressure

The earlier trace inserts an input bubble. This experiment uses a **globally stalled teaching pipeline**: when a valid final stage faces a refusing sink, every stage holds and the source retains unaccepted input. An empty final stage still permits advancement. Backpressure can thus propagate from output to input. Actual kernels may have different buffer depths, enables and stall protocols; the MaxJ addition alone does not determine them. Short batches pay fill and drain costs. For long batches the slowest of supply, computation and drain bounds the sustainable rate.

![Stall the output, then vary depth and input spacing](@asset/maxeler-vector-stream/experiment.en.html?instance=maxeler-vector-stream-lab)

Without scripts: With two stages, continuous supply and a stalled sink at ticks 2 and 3, the first two pairs enter at 0 and 1. Both stages hold at 2 and 3. Tick 4 delivers 5 and accepts pair three; ticks 5 and 6 deliver 11 and 10. Input traffic totals 24 B.
