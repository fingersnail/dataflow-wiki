---
kb_id: information_bfa62e94f8ea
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
    - https://arxiv.org/pdf/2311.14641
  related: ["information_9de42622389d","information_6f859ac9f5ab","information_329704cadfc5"]
  derived_from: []
  supersedes: []
---

# Neuromorphic Intermediate Representation (NIR)

The Neuromorphic Intermediate Representation (NIR) describes neural dynamics as connected primitives. Graphs can contain affine maps, evolving state and threshold-triggered events. Backends read the same graph and implement it using their own execution methods. [Pedersen et al., NIR, Fig. 1 and discretization examples](https://arxiv.org/pdf/2311.14641)

## One equation, two updates

Consider [leaky integration](../information_9de42622389d/index.en.md) with no input or firing, rest at zero, time constant τ and initial state 8. Forward Euler multiplies by 1−Δt/τ per step. Exact decay multiplies by exp(−Δt/τ). With steps of half a time constant, two steps give 2 versus about 2.94.

![Set the step to τ. Compare both states after one step at t=τ with two steps under the original setting. Only displayed values are rounded.](@asset/nir-time/trace.en.html?instance=nir-time)

## Comparing platforms

Matching time constants and wiring does not guarantee identical samples. Align physical time, then check discretization, threshold and reset conventions. [NIR2FPGA](../information_6f859ac9f5ab/index.en.md) also separates fixed-point quantization so temporal and numerical approximations can be distinguished.
