---
kb_id: information_9de42622389d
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
    - https://arxiv.org/pdf/1901.09948
  related: ["information_806889e2fe6f","information_a5bacb9b24cd","information_483597ea2254","information_9b050e4c91b3"]
  derived_from: []
  supersedes: []
---

# Leaky integrate-and-fire neurons

A leaky integrate-and-fire (LIF) neuron accumulates inputs in its membrane potential. With no input, the potential decays toward rest. Reaching threshold generates a spike and resets the potential. Downstream units receive the spike while the potential stays local for the next update. [Neftci et al., Surrogate Gradient Learning, Section II](https://arxiv.org/pdf/1901.09948)

## Compare before resetting

In this discrete example rest is zero. Multiply the previous final state by k and add the input. At 6 or above emit a spike and reset to zero. For inputs 4, 2, 1 and k=0.5, tick two gives only 2+2=4. With k=1 it reaches 6 and tick three starts from zero.

![Change the second input to 4. Both fire once, at pre-reset values 6 and 8. Inspect what the dashed paths pass forward.](@asset/lif-state/trace.en.html?instance=lif-state)

## Implementation choices

Subtracting the threshold instead would leave 2 from 8. Reset semantics, time step and event order all affect subsequent spikes. [BSim](../information_483597ea2254/index.en.md) must deliver events on time, while [spatio-temporal backpropagation](../information_806889e2fe6f/index.en.md) follows state links backward.
