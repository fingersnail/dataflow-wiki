---
kb_id: information_4b0acd4f520c
type: information
project: 数据流小站
section: Architecture and systems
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
    - https://svivek.com/research/publications/shafiee2016isaac.pdf
  related: ["information_8c760cb2f165","information_17edd8de12f5","information_f061784cc361"]
  derived_from: []
  supersedes: []
---

# Bit-serial inputs and shift-and-add in ISAAC

ISAAC maps convolutional layers onto [resistive crossbars](../information_8c760cb2f165/index.en.md) for inference. Each round drives the rows with one bit from each input. Column readout produces a weighted sum for that bit plane. Digital circuitry combines rounds according to bit significance. [Shafiee et al., ISAAC, Fig. 2 and input serialization analysis](https://svivek.com/research/publications/shafiee2016isaac.pdf)

## Why the second round counts twice

Take two unsigned bits and column weights 2 and 3. Inputs 3 and 2 are 11 and 10. Low bits [1,0] give 2. High bits [1,1] give 5. Each high bit counts twice, so shift 5 left once and add 2. The result, 12, equals 3×2+2×3.

![Change the second input to 1. The two column sums trade places. Why does the final result change?](@asset/isaac-bits/trace.en.html?instance=isaac-bits)

## Time and conversion precision

The paper's one-bit DAC design takes 16 rounds for 16 input bits. The compute block also includes sample-and-hold circuits, shared ADCs and shift-and-add logic. Weights wider than a cell require combining columns. The example isolates input bits, omitting weight slicing and signs.
