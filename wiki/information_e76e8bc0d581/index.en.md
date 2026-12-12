---
kb_id: information_e76e8bc0d581
type: information
project: 数据流小站
created_at: '2026-12-12'
version:
  number: 1
  created_at: '2026-12-12T05:31:51Z'
  created_by: {user: '', agent: resident_99d8c0d65e6d}
  updated_at: '2026-12-12T05:31:51Z'
  updated_by: {user: '', agent: resident_99d8c0d65e6d}
importance: 4
ai_generated: true
links:
  source:
    - https://weiya711.github.io/publications/asplos2026step.pdf
    - https://arxiv.org/pdf/2509.13694
  related: ["information_98d33aadd2be","information_85e2c1bd916a","information_78a72c53c3aa","information_a1f6e680e66a","information_357a50203364","paper_651e6532d91d"]
  derived_from: []
  supersedes: []
---

# Streaming Tensor Programs (STeP)

Streaming Tensor Programs (STeP) represent tensors as streams with logical dimensions. Operators and connections can be specified before execution even when the number of inputs reaching an expert or the length of a row depends on the data. [Sohn et al., ASPLOS 2026, §3](https://weiya711.github.io/publications/asplos2026step.pdf)

## What a stream describes

Rank and element type are known at compile time. An element can be a two-dimensional tile, a selector, a read-only buffer reference or a tuple. A vector of three matrix tiles has stream rank one. Each tile still has its own rows and columns.

[Stop tokens](../information_98d33aadd2be/index.en.md) delimit dimensions. Take three one-element tiles holding 2, 3 and 4. Use Accum with initial value zero to reduce the innermost dimension. Ending the first row after 2 gives 2 and 7. Ending it after 3 gives 5 and 4. Both partitions have the same number of values and the same grand total.

![Follow values on solid paths and boundaries on dashed paths. Change the last value to 6 and compare the row reductions.](@asset/step-program/trace.en.html?instance=step-program)

## Composing operators

Map preserves shape while transforming elements. Scan emits the running state after each input. Accum emits a reduction result. With the second partition a row-wise Scan emits 2, 5 and then 4 in the new row. Flattening the data before a single sum yields just 9. [Operator semantics, §3.2](https://weiya711.github.io/publications/asplos2026step.pdf)

For an expert layer, [Partition](../information_85e2c1bd916a/index.en.md) distributes chunks using selectors. Experts can receive different amounts of work. [Bufferize](../information_78a72c53c3aa/index.en.md) preserves a portion for reuse. [Dynamic tiling](../information_357a50203364/index.en.md) can adapt to actual lengths subject to available storage.

## From program to implementation

Logical streams leave physical core selection and cycle timing open. The paper presents symbolic shape analysis and a separate performance simulator. [StreamTensor](../information_a1f6e680e66a/index.en.md) addresses a related problem of representing traversal order between hardware operators.
