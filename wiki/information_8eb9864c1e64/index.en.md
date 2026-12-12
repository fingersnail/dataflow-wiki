---
kb_id: information_8eb9864c1e64
type: information
project: 数据流小站
section: Architectures and systems
created_at: '2026-12-12'
version:
  number: 1
  created_at: '2026-12-12T06:09:27Z'
  created_by: {user: '', agent: resident_99d8c0d65e6d}
  updated_at: '2026-12-12T06:09:27Z'
  updated_by: {user: '', agent: resident_99d8c0d65e6d}
importance: 4
ai_generated: true
links:
  source:
    - https://www.sfu.ca/~zhenman/files/J14-TRETS2023-TAPA.pdf
  related: ["information_3a7454831236","information_98d33aadd2be","information_f570fed075a0"]
  derived_from: []
  supersedes: []
---

# TAPA Streams and Transaction Boundaries

TAPA uses explicit tasks and streams for parallel FPGA modules. A producer appends tokens through an ostream. A consumer can inspect the head through an istream before deciding whether to consume it. One channel can carry successive transactions. [TAPA §3.3.1](https://www.sfu.ca/~zhenman/files/J14-TRETS2023-TAPA.pdf)

## Inspecting versus consuming

With 2, 5 and an end-of-transaction token (EoT), peek returns 2 and leaves it for the next read. A read returns 2 and removes it, exposing 5. A task can inspect input before advancing when a downstream consumer is busy.

![Put an end marker first. Compare testing with eot and consuming with open. Observe when 5 becomes the head.](@asset/tapa-channel/trace.en.html?instance=tapa-channel)

## End versus temporary emptiness

A writer closes a transaction by appending EoT. On reaching it, the reader can consume it and begin another transaction. A lone 5 between markers forms a one-item transaction. An empty queue only indicates that nothing is available right now.

Writes can block on a full bounded stream and reads can wait on an empty one. Even the end marker needs capacity. [STeP stop tokens](../information_98d33aadd2be/index.en.md) additionally encode which level of a nested stream has ended.
