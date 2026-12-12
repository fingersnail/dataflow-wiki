---
kb_id: information_d50e77e7f060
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
    - https://doi.org/10.1126/scirobotics.abk2948
  related: ["information_6fafbb572aa5","information_91e7152a9bee","information_ff9e250594e1"]
  derived_from: []
  supersedes: []
---

# Virtual grouping and instant primitives in TianjicX

[TianjicX](../information_6fafbb572aa5/index.en.md) groups physical cores through register settings. Cores in a phase group share a phase cycle. Several phase groups can form a step group with a shared time-step trigger cycle. One [activity](../information_91e7152a9bee/index.en.md) can span multiple phase groups, while tasks in separate step groups can advance independently. [Ma et al., Fig. 3C–F](https://doi.org/10.1126/scirobotics.abk2948)

## Offset phases within a shared step

Consider four cores in a step group. C0 and C1 start a phase together, as do C2 and C3. The pairs can start at different times. A four-core barrier at every phase would force the faster pair to wait for the slower one at each boundary.

## How a request takes effect

A core normally runs a periodic sequence of static primitives. Another activity can send an instant primitive index. The interactive router queues it and returns an acknowledgment. The controller takes the head entry and executes the corresponding primitive. The acknowledgment establishes receipt and gives no guarantee of completion.

![This example delays dequeue. Change the index and pause at acknowledgment to inspect the queue.](@asset/instant-primitive/trace.en.html?instance=instant-primitive)

The index numbers are illustrative. In addition to [delivering data](../information_ff9e250594e1/index.en.md), this mechanism can request a particular operation at the destination.
