---
kb_id: information_52673b947984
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
    - https://doi.org/10.1126/scirobotics.abm6996
  related: ["information_d85140e8b9c7","information_9b050e4c91b3"]
  derived_from: []
  supersedes: []
---

# Continuous attractor networks and heading codes

A continuous attractor neural network (CANN) represents a continuous variable through population activity. Each neuron prefers a location or direction. Those near the current input form a peak of activity. For example, recurrent excitation between neurons with similar preferences can sustain a peak. The peak can move as input changes. [Yu et al., CANN module, Eq. 2](https://doi.org/10.1126/scirobotics.abm6996)

## Distance across zero

Going from 350° to 0° takes just 10°. Direct subtraction would put these neighbors 350° apart. With both angles in one revolution, first take the absolute difference Δ and then d=min(Δ,360°−Δ).

For four preferred directions, divide d by a width of 45°, square, multiply by −0.5 and exponentiate. At 350°, the 0° unit responds at about 0.98 and the 270° unit at about 0.21. The response measures proximity to a preferred heading.

![Read the pointer and then the blue distances. Switch to 280° to see which bars exchange lengths. Values are rounded to two decimals.](@asset/cann-heading/trace.en.html?instance=cann-heading)

## From encoding to network state

The diagram computes only the input code. [NeuroGPR](../information_d85140e8b9c7/index.en.md) used 128 neurons for heading and a 64×64 population for position. Attractor dynamics update network activity before it reaches the [liquid pool](../information_9b050e4c91b3/index.en.md).
