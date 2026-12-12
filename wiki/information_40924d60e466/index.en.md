---
kb_id: information_40924d60e466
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
    - https://doi.org/10.1109/TC.2023.3311948
  related: ["information_6b51e08230af","information_a58b42e69154"]
  derived_from: []
  supersedes: []
---

# Computation, storage and access tasks in SongC

In the [SongC](../information_6b51e08230af/index.en.md) task graph, computation and storage are nodes. Access tasks are directed edges between them. Storage records shape, precision, layout and buffering. Making storage explicit allows multiple computations to share data or lets the compiler split, replicate or move it to another core. [Lin et al., Figs. 3 and 5](https://doi.org/10.1109/TC.2023.3311948)

## Two cores reading one value

Source S holds 7. C0 needs x+1 and C1 needs 2x. With unicast S sends 7 twice. In the paper's multicast example S sends it to C0, which relays it to C1. Both produce 8 and 14. The second send falls to a different core.

![At the second arrival compare the source send counts. Both panels defer arithmetic until after delivery for comparison.](@asset/songc-access/trace.en.html?instance=songc-access)

## Mapping specifies lifetimes

Relaying still takes two transfers. C0 must retain the value through both local use and forwarding. With space and time coordinates attached, computation can occupy one slot, storage can span several, and access can follow a sequence of locations. The effect on [throughput](../information_a58b42e69154/index.en.md) also depends on contention at the relay.
