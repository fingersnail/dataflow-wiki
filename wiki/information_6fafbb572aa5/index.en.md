---
kb_id: information_6fafbb572aa5
type: information
project: 数据流小站
section: Architecture and systems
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
  related: ["information_fc453548e733","information_91e7152a9bee","information_d50e77e7f060","information_d85140e8b9c7"]
  derived_from: []
  supersedes: []
---

# TianjicX architecture

TianjicX is a brain-inspired chip for concurrent intelligent tasks. While scene recognition handles one frame, another task may receive several events. A 16×10 mesh connects 160 functional cores. Groups of cores can progress at different rates and exchange data or scheduling requests. [Ma et al., Science Robotics, Figs. 3 and 5](https://doi.org/10.1126/scirobotics.abk2948)

## Four modules inside a core

The axon of a functional core (FCore) rearranges data. The dendrite has 128 multiply-accumulators and also supports elementwise operations. The soma handles nonlinear operations and memory management, with a configurable integration window through LIF+. The router can send soma results directly. A controller schedules the four modules separately over a unified memory address space.

![One channel doubles and rectifies its input. With −3 the dendrite gives −6 and the other group receives 0. Dashed edges denote control.](@asset/tianjicx-core/trace.en.html?instance=tianjicx-core)

## Timing beyond the core

[One activity](../information_91e7152a9bee/index.en.md) can span several phase groups. Routing is synchronous within a group and asynchronous across groups. An [interactive router](../information_d50e77e7f060/index.en.md) can also pass another activity's request to the controller. The example traces one delivery. Its latency depends on scheduling.

The related [Tianjic](../information_fc453548e733/index.en.md) platform runs [NeuroGPR](../information_d85140e8b9c7/index.en.md) for place recognition. Its hardware configuration and measurements do not carry over to TianjicX.
