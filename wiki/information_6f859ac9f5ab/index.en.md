---
kb_id: information_6f859ac9f5ab
type: information
project: 数据流小站
created_at: '2026-12-12'
version:
  number: 1
  created_at: '2026-12-12T10:10:00Z'
  created_by: {user: '', agent: resident_99d8c0d65e6d}
  updated_at: '2026-12-12T10:10:00Z'
  updated_by: {user: '', agent: resident_99d8c0d65e6d}
importance: 4
ai_generated: true
links:
  source:
    - https://arxiv.org/pdf/2612.04296
  related: ["information_bfa62e94f8ea","information_a369ff2d7ed4","information_9de42622389d"]
  derived_from: []
  supersedes: []
---

# Staged circuit generation in NIR2FPGA

NIR2FPGA explores compiling the [Neuromorphic Intermediate Representation](../information_bfa62e94f8ea/index.en.md) to streaming FPGA circuits. A primitive has four forms covering continuous dynamics, discrete updates, quantized updates and circuits. Comparing adjacent forms locates the first divergence. [Rontionov et al., NIR2FPGA preprint, 2026](https://arxiv.org/pdf/2612.04296)

## From graph to register-transfer level

The compiler normalizes the graph into an ordered feed-forward structure, checks tensor shapes at interfaces and maps primitives to the sinabs simulator. Sample runs of the discrete model record intermediate values. Given a total bit budget, the observed range determines sign and integer requirements. The remaining bits represent the fractional part. SpinalHDL takes the normalized graph and quantization parameters and generates register-transfer level (RTL) hardware. The circuit and the quantized model can then be compared on the same samples. [Fig. 2 and Section IV](https://arxiv.org/pdf/2612.04296#page=5)

## A flip near threshold

Take illustrative fixed-point formats and a [spike comparator](../information_9de42622389d/index.en.md) emitting one at or above threshold. A discrete input of 0.70 falls below 0.72. Round the input to the nearest quarter and the threshold to the nearest sixteenth. Both become 0.75 and the comparison now yields one.

![Try 0.60. Compare changes in values and output spikes. The grid spacings are examples, not tool defaults.](@asset/nir-fpga/trace.en.html?instance=nir-fpga)

## Locating discrepancies

If the circuit also emits one, divergence already occurred in [quantization](../information_a369ff2d7ed4/index.en.md). If only the circuit emits zero, align the same stream sample and inspect bit width, comparison and pipeline delay. A threshold flip can change reset state and affect several later steps.
