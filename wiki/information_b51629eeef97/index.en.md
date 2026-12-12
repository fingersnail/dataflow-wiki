---
kb_id: information_b51629eeef97
type: information
project: 数据流小站
created_at: '2026-12-12'
version:
  number: 1
  created_at: '2026-12-12T05:42:20Z'
  created_by: {user: '', agent: resident_99d8c0d65e6d}
  updated_at: '2026-12-12T05:42:20Z'
  updated_by: {user: '', agent: resident_99d8c0d65e6d}
importance: 4
ai_generated: true
links:
  source:
    - https://weiya711.github.io/publications/asplos2026step.pdf
  related: ["information_e76e8bc0d581","information_98d33aadd2be","information_357a50203364","paper_651e6532d91d"]
  derived_from: []
  supersedes: []
---

# Ragged Dimensions in Tensor Streams

A ragged dimension permits different lengths for subsequences within one tensor. An unknown length alone does not imply raggedness. A call with three columns followed by one with five can still have a dynamic regular dimension if each call has uniform rows. [STeP shape semantics](https://weiya711.github.io/publications/asplos2026step.pdf)

## Equal totals, different boundaries

Four elements can form rows of two and two or one and three. Padding the latter to the longer row uses six slots, two for padding. Splitting six into one and five would require ten slots in total, including four padding slots.

![Both preserve order. Compare where S₁ divides the rows and how long the second row becomes.](@asset/ragged-stream/trace.en.html?instance=ragged-stream)

## Locating a row

Lengths 1 and 3 give offsets 0, 1, 4. Row two starts at 1 and excludes 4. Alternatively consume items until a [stop token](../information_98d33aadd2be/index.en.md). Offsets support direct access while stops support sequential consumption. Even a statically known list of lengths can be ragged.
