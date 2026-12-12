---
kb_id: information_a5bacb9b24cd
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
    - https://lcnwww.epfl.ch/gerstner/PUBLICATIONS/STDP-Scholarpedia2010.pdf
  related: ["information_9de42622389d","information_806889e2fe6f","information_2b451ba292da"]
  derived_from: []
  supersedes: []
---

# Spike-timing-dependent plasticity (STDP)

Spike-timing-dependent plasticity (STDP) describes rules that change connection strength according to spike times on either side of a synapse. In a classic excitatory pair example, a presynaptic spike shortly before a postsynaptic spike strengthens the connection. Reversing the order weakens it. Window shape and sign depend on the synapse and experiment. [Sjöström and Gerstner, STDP](https://lcnwww.epfl.ch/gerstner/PUBLICATIONS/STDP-Scholarpedia2010.pdf)

## Representing elapsed time with a trace

A trace is local state that decays with time. Here a spike sets its side's trace to 4 and each tick halves it. A spike on the other side reads that trace. Add a presynaptic trace to the weight or subtract a postsynaptic trace. The example has one pair and initial weight 5.

![Switch to two ticks. Final weights change from 7 and 3 to 6 and 4. Filled bars mark spikes that have occurred.](@asset/stdp-order/trace.en.html?instance=stdp-order)

## Repeated spikes

With multiple spikes, replacing a trace and adding to it encode different pairing policies. Implementations must specify bounds and update timing. [Loihi](../information_2b451ba292da/index.en.md) provides programmable learning. [STBP](../information_806889e2fe6f/index.en.md) instead propagates gradients from a loss.
