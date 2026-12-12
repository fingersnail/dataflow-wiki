---
kb_id: information_0816bd0b4b24
type: information
project: 数据流小站
created_at: '2026-12-12'
version:
  number: 1
  created_at: '2026-12-12T09:45:00Z'
  created_by: {user: '', agent: resident_99d8c0d65e6d}
  updated_at: '2026-12-12T09:45:00Z'
  updated_by: {user: '', agent: resident_99d8c0d65e6d}
importance: 4
ai_generated: true
links:
  source:
    - https://doi.org/10.1038/s41928-024-01277-y
  related: ["information_ff9e250594e1","information_a369ff2d7ed4","information_6fafbb572aa5","information_329704cadfc5"]
  derived_from: []
  supersedes: []
---

# General-purpose brain-inspired computing

General-purpose brain-inspired computing (GPBIC) studies how a brain-inspired system can express, schedule and run different computations. A classifier with a thousand labels may still run just one fixed network. To run a program with feedback, the system must also represent state, order its updates and route results to the next invocation. [Zhang et al., Nature Electronics, Fig. 4](https://doi.org/10.1038/s41928-024-01277-y)

## Two schedules for one expression

Suppose a unit can multiply once per round. Reusing it for 2×3 + 4×1 takes two rounds and storage for 6 until 4 arrives. Splitting the work takes one multiplication round, another unit and two simultaneous input streams. Both schedules still require an addition. The parallel side could add after round one. The animation aligns the additions for comparison. More parallel units also change how much data must move at once.

![Pause after the first round to count available products. Change the second term to 4×2 and both schedules give 14.](@asset/gpbic-model/trace.en.html?instance=gpbic-model)

## Three levels of programmability

Generality depends on the range of functions and workloads a system handles at the required performance. A system must also define [permissible error](../information_a369ff2d7ed4/index.en.md) and [when work may proceed](../information_ff9e250594e1/index.en.md). The authors discuss generalization at the levels of application patterns, hardware structures and software systems. Convolution and neuronal integration can share accumulation and a multiply-accumulate array. The compiler must also allocate persistent storage for membrane potential.

[Graph representation and compilation](../information_329704cadfc5/index.en.md) addresses program decomposition. [TianjicX](../information_6fafbb572aa5/index.en.md) illustrates sharing hardware across tasks. Neither example alone establishes how general a platform is.
