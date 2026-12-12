---
kb_id: information_dfdb344e1e87
type: information
project: 数据流小站
created_at: '2026-12-12'
version:
  number: 1
  created_at: '2026-12-12T05:45:39Z'
  created_by: {user: '', agent: resident_99d8c0d65e6d}
  updated_at: '2026-12-12T05:45:39Z'
  updated_by: {user: '', agent: resident_99d8c0d65e6d}
importance: 4
ai_generated: true
links:
  source:
    - https://arxiv.org/pdf/2509.13694
  related: ["information_a1f6e680e66a","information_be15d788bc11","paper_6bba9f67474d"]
  derived_from: []
  supersedes: []
---

# Tensor Stream Layout Converters

A tensor stream layout converter accepts slices in producer order and emits them in consumer order while preserving logical coordinates. [StreamTensor Figure 7](https://arxiv.org/pdf/2509.13694)

## Why the second item waits

Rows arrive as 1,2,3,4 while columns require 1,3,2,4. In a FIFO the 2 blocks the later 3. Holding 2 separately permits 3 to leave first. The diagram fills all four slots before reading to make addresses explicit.

![Blue cells hold intermediates. Gold marks the second output. Locate the crossing paths.](@asset/stream-layout/trace.en.html?instance=stream-layout)

## Buffer lifetime

Full buffering is one choice. With the first item forwarded, the second can wait separately for the third. Port availability and downstream stalls affect capacity. Ping-pong buffers can overlap reading one group with writing another, provided both sides finish before swapping.

[StreamTensor](../information_a1f6e680e66a/index.en.md) can keep conversion abstract before generating loops. Matching [itensor](../information_be15d788bc11/index.en.md) traversals avoid storage specifically for reordering.
