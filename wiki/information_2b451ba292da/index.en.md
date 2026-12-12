---
kb_id: information_2b451ba292da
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
    - https://rist.ro/docs/loihi.pdf
  related: ["information_bef777e66226","information_a5bacb9b24cd","information_6073dc6bdb78"]
  derived_from: []
  supersedes: []
---

# Axon routing and synaptic expansion on Loihi

First-generation Loihi distributes spikes in two stages. A source stores destination cores and their axon identifiers. The receiver uses its local identifier to expand a list of synapses with targets, weights and delays. [Davies et al., Loihi, Figs. 3 and 4](https://rist.ro/docs/loihi.pdf)

## One axon entry can yield several weights

Suppose a spike reaches u and v. With both on A, axon 4 can index two entries. Moving v to B requires messages to A and B. B can assign its input number 9. Identifiers are local to the receiver, so the sender need not attach individual weights.

![Change the second weight to −1. Ignoring delays, compare message counts and synaptic contributions from one spike.](@asset/loihi-fanout/trace.en.html?instance=loihi-fanout)

## What happens inside the core

SYNAPSE processes incoming spikes, DENDRITE updates current and voltage, and AXON generates outgoing messages. LEARNING can change weights at epoch boundaries using rules such as those based on [spike traces](../information_a5bacb9b24cd/index.en.md). The diagram stops at synaptic contributions. Voltage also depends on prior state. See [SpiNNaker multicast](../information_bef777e66226/index.en.md) and [delta transmission on Loihi 2](../information_6073dc6bdb78/index.en.md).
