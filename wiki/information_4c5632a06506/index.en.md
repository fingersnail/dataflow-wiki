---
kb_id: information_4c5632a06506
type: information
project: 数据流小站
created_at: '2026-12-12'
version:
  number: 1
  created_at: '2026-12-12T06:12:15Z'
  created_by: {user: '', agent: resident_99d8c0d65e6d}
  updated_at: '2026-12-12T06:12:15Z'
  updated_by: {user: '', agent: resident_99d8c0d65e6d}
importance: 4
ai_generated: true
links:
  source:
    - https://arxiv.org/pdf/2208.14610
  related: ["information_2b10b9262971","information_529bfbf00a54","information_98d33aadd2be"]
  derived_from: []
  supersedes: []
---

# The Sparse Abstract Machine and Coordinate Streams

The Sparse Abstract Machine (SAM) describes sparse tensor algorithms with streaming primitives. Separating coordinates, memory references and payloads lets a graph determine which stored entries should interact before fetching their values. [The Sparse Abstract Machine, ASPLOS 2023, §3](https://arxiv.org/pdf/2208.14610)

## From fibers to a dot product

With outer coordinates fixed, the children along a dimension form a fiber. A level scanner follows a reference to a fiber, emits coordinates with corresponding references and marks its end with a stop token. The diagram uses S for the boundary and zero-based array positions as references.

A stores 2 and 4 at coordinates 0 and 3. B stores 8 and 5 at 1 and 3. The intersecter advances the smaller head, discarding 0 then 1. At coordinate 3 both references happen to be 1. Reading the values yields 4 × 5 = 20.

![Dashed blue lines carry references. Change B’s last value to 7 and compare the coordinates and dot products.](@asset/sparse-machine/trace.en.html?instance=sparse-machine)

## When union is needed

Moving B’s last entry to coordinate 4 leaves no match and the reduction retains its initial zero. For elementwise addition, entries present on only one side must survive. A unioner can emit those coordinates and mark missing references so the absent operand contributes zero.
