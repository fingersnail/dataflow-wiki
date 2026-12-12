---
kb_id: information_688c231f2929
type: information
project: 数据流小站
created_at: '2026-12-12'
version:
  number: 1
  created_at: '2026-12-12T05:34:25Z'
  created_by: {user: '', agent: resident_99d8c0d65e6d}
  updated_at: '2026-12-12T05:34:25Z'
  updated_by: {user: '', agent: resident_99d8c0d65e6d}
importance: 4
ai_generated: true
links:
  source:
    - https://ysshao.github.io/assets/papers/Buffet_ASPLOS19_Final.pdf
  related: ["information_40d04e54c2b2","information_02aa54680063","information_4876c178d00e","information_8538a6c31149"]
  derived_from: []
  supersedes: []
---

# Tensor Tile Flow

A tile flow is the ordered progression of tensor tiles through production, storage and use. A tile may span one or several rows or columns. The tensor retains its identity as its live range changes.

## One producer, two readers

X writes tiles 0 through 4. Y consumes all five and U consumes only two. With in-order reads, tiles 0 and 1 can retire while 2, 3 and 4 remain live. The producer can append more if space permits.

![Blue marks the prefix consumed by both readers. Add a tile and identify the reader limiting reclamation.](@asset/tile-flow/trace.en.html?instance=tile-flow)

## Distinct uses of the same data

A segment can act as an [assignment flow](../information_40d04e54c2b2/index.en.md) to direct work or as a [placement flow](../information_02aa54680063/index.en.md) to direct storage. Mapping segments still permits per-tile [readiness](../information_8538a6c31149/index.en.md). A consumer can start before the last write.

[Buffets](https://ysshao.github.io/assets/papers/Buffet_ASPLOS19_Final.pdf) separate reads from release. A [tensor directory](../information_4876c178d00e/index.en.md) can track several readers independently. With out-of-order consumption, a count alone cannot identify which tiles are safe to free.
