---
kb_id: information_bef777e66226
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
    - https://www.frontiersin.org/journals/neuroscience/articles/10.3389/fnins.2019.00231/full
  related: ["information_f74d676edad5","information_2b451ba292da"]
  derived_from: []
  supersedes: []
---

# Multicast routing in SpiNNaker

SpiNNaker simulates neural networks on programmable cores. A spike may affect targets on several chips. The source injects one keyed multicast packet. Routers replicate it to selected local processors and links to neighboring chips. [SpiNNTools, Fig. 2](https://www.frontiersin.org/journals/neuroscience/articles/10.3389/fnins.2019.00231/full)

## Table order matters

Each entry specifies a key, a mask and a set of outputs. Mask bits set to one participate in comparison. In a four-bit example, `10**` has mask 1100. Key 1011 matches both `10**` and exact entry 1011. Hardware takes the first match, so placing the exact entry later shadows the exception.

![Amber marks the selected entry. Switch to key 1001. Do the tables still choose different outputs?](@asset/spinnaker-key/trace.en.html?instance=spinnaker-key)

## One injection, several destinations

[Address events](../information_f74d676edad5/index.en.md) identify the sender on a shared link. Multicast also selects receivers. A common route prefix carries one packet, but branches still carry copies. Even a single destination core may need many synaptic updates. [Loihi](../information_2b451ba292da/index.en.md) illustrates expansion at the destination.
