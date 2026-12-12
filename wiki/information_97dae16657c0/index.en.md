---
kb_id: information_97dae16657c0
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
  related: ["information_a474289bc0b5","information_d85140e8b9c7"]
  derived_from: []
  supersedes: []
---

# Voxel grids for event streams

A voxel grid bins an [event stream](../information_a474289bc0b5/index.en.md) by pixel location and time. Each pixel has one accumulated value per time bin. Together the sequences form an array indexed by width, height and time. [Gallego et al., Section 3.1 and Fig. 3](https://arxiv.org/pdf/1904.08405)

## Two orders with the same sum

One pixel brightens and darkens, giving +1 then −1. A signed sum over the window gives zero. Reversing the order gives zero too, as does silence. Placing events at the first and last centers of three bins distinguishes all three cases.

![Reverse the polarities. Compare the image pixel with the time slices at that location in the grid.](@asset/event-voxel/trace.en.html?instance=event-voxel)

## Between two bin centers

Linear interpolation can give a positive event at normalized time 0.25 contributions of 0.75 and 0.25 at centers zero and one. The sum stays one and crossing a bin boundary causes less abrupt change. Opposite polarities can still cancel within a bin. Separate polarity channels prevent cancellation at a storage cost.
