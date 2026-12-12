---
kb_id: information_78a72c53c3aa
type: information
project: 数据流小站
created_at: '2026-12-12'
version:
  number: 1
  created_at: '2026-12-12T05:44:38Z'
  created_by: {user: '', agent: resident_99d8c0d65e6d}
  updated_at: '2026-12-12T05:44:38Z'
  updated_by: {user: '', agent: resident_99d8c0d65e6d}
importance: 4
ai_generated: true
links:
  source:
    - https://weiya711.github.io/publications/asplos2026step.pdf
  related: ["information_e76e8bc0d581","information_98d33aadd2be","information_d29d074116b4","paper_651e6532d91d"]
  derived_from: []
  supersedes: []
---

# Bufferize and Streamify

Bufferize stores a portion of an input stream on chip in order and emits a read-only reference. Streamify reads the tiles through that reference, allowing another traversal. [STeP §3.2.2](https://weiya711.github.io/publications/asplos2026step.pdf)

## Choosing a region

Two external reads of [2,5] move four items. Bufferize the row once and pass the reference to two Streamify operations. External memory supplies two items, while on-chip storage still serves both traversals.

![Dashed blue lines carry reference X to the on-chip row. Solid lines carry values. Compare full-row reads from DRAM and both outputs.](@asset/bufferize-stream/trace.en.html?instance=bufferize-stream)

## Reference lifetime

Bufferization rank selects the inner dimensions grouped into a buffer. [Row boundaries](../information_98d33aadd2be/index.en.md) delimit a row. Emitting a reference does not mean the last reader has started, so overwriting its data immediately would be unsafe.

A single-pass consumer may gain nothing from buffering. Here streams carry references. A [buffet](../information_d29d074116b4/index.en.md) exposes indexed reads and explicit prefix release.
