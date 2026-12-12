---
kb_id: information_f74d676edad5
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
    - https://web.stanford.edu/group/brainsinsilicon/documents/09_conf_IEEE_DI_AER.pdf
  related: ["information_a474289bc0b5","information_bef777e66226"]
  derived_from: []
  supersedes: []
---

# Address-event representation (AER)

Address-event representation (AER) identifies an event by the address of the emitting port. Several ports share one physical link and the receiver recovers logical channels from addresses. An address identifies the port and can recur many times. [A Delay-Insensitive Address-Event Link, Section I](https://web.stanford.edu/group/brainsinsilicon/documents/09_conf_IEEE_DI_AER.pdf)

## Concurrent requests, serial delivery

Suppose sources 1 and 3 request together. Dedicated lines can carry both. If a shared link accepts one address per round and the arbiter picks 1, source 3 must hold its request. The receiver decodes 1 and gets 3 next round. Delivery order reflects arbitration and cannot establish which source activated first.

![Change priority and inspect the pending address after the first delivery. The example assumes lossless delivery to an available receiver.](@asset/address-events/trace.en.html?instance=address-events)

## Address and time

A [vision event](../information_a474289bc0b5/index.en.md) can encode pixel position and polarity in an address. Queueing during bursts distorts timing if the receiver treats arrival as occurrence. A source timestamp costs extra information. [SpiNNaker](../information_bef777e66226/index.en.md) also uses an event key to select routing branches.
