---
kb_id: information_be15d788bc11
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
  related: ["information_a1f6e680e66a","information_dfdb344e1e87","paper_6bba9f67474d"]
  derived_from: []
  supersedes: []
---

# Iterative Tensors (itensor)

An iterative tensor in [StreamTensor](../information_a1f6e680e66a/index.en.md) describes a tensor value together with its traversal. Slice size, iteration counts and the mapping from each iteration to a data region are part of the interface. [Type system, Figure 5](https://arxiv.org/pdf/2509.13694)

## From loop indices to coordinates

Let i and j range over 0 and 1 with j inside. Each iteration reads one scalar. Mapping to (i,j) visits the top row first. Mapping to (j,i) makes the second read land at bottom left. Both traversals can share the same physical matrix.

![Select 2A. On the second iteration, mapping loop index (0,1) to (1,0) reads 6 into y[1].](@asset/iterative-tensor/trace.en.html?instance=iterative-tensor)

## Reading a slice

For a four-by-six matrix, use two-by-three slices with steps two and three. Origins (0,0), (0,3), (2,0), (2,3) cover 24 elements in four slices. Trip count alone would not tell whether slices overlap.

An itensor is immutable. Lowering introduces a FIFO that changes on reads and writes. The compiler uses the coordinates before lowering to identify [order conversions](../information_dfdb344e1e87/index.en.md).
