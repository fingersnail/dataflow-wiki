---
kb_id: information_a474289bc0b5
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
    - https://arxiv.org/pdf/1904.08405
  related: ["information_97dae16657c0","information_f74d676edad5","information_d85140e8b9c7"]
  derived_from: []
  supersedes: []
---

# Dynamic vision sensors (DVS)

A dynamic vision sensor (DVS) lets each pixel report brightness changes independently. An event typically carries (x, y, t, p). The coordinates identify the pixel, t gives the time and polarity p distinguishes brightening from darkening. A bright wall in a still scene may produce no events for a long time. [Gallego et al., Event-based Vision, Section 2](https://arxiv.org/pdf/1904.08405)

## When the reference changes

In an ideal model a pixel compares log brightness with the reference from its last event. A difference of logarithms corresponds to an intensity ratio. Set both threshold magnitudes to two illustrative units and start at zero. At one the pixel stays silent and retains zero. At two the accumulated change triggers a positive event and updates the reference to two.

![Set the last level to 2. Compare the final output. ∅ means silence. Dashed lines carry the updated reference to the next comparison.](@asset/dvs-log/trace.en.html?instance=dvs-log)

## Bursts in a sparse stream

An edge moving across many pixels can crowd an [address-event link](../information_f74d676edad5/index.en.md). Downstream processing can use events directly or build a [voxel grid](../information_97dae16657c0/index.en.md). In [NeuroGPR](../information_d85140e8b9c7/index.en.md), separate paths extract features from events and conventional frames.
