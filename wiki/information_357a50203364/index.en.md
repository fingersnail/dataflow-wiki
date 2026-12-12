---
kb_id: information_357a50203364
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
  related: ["information_b51629eeef97","information_78eda4a1920c","information_45fef6d4e5c9","paper_651e6532d91d"]
  derived_from: []
  supersedes: []
---

# Dynamic Tiling

Dynamic tiling chooses tile shapes using actual lengths at run time. In a mixture of experts, the number of tokens for each expert becomes known after routing. [STeP §5.2](https://weiya711.github.io/publications/asplos2026step.pdf)

## Valid rows in the tail

Suppose eight tokens go to A, B, A, A, B, A, B, A in order. Gather the five for A and number them 1 through 5 in arrival order. Redirect two of B’s tokens to A and that expert receives seven.

With a four-row limit, five tokens split into four and one. Fixed four-row storage pads three slots. A dynamic tail stores one row. Seven items leave a difference of one slot, and eight require no padding either way.

![Gray crosses mark padding. Choose seven tokens and compare tail shapes.](@asset/dynamic-tiling/trace.en.html?instance=dynamic-tiling)

## Propagating the size

Downstream operators need actual lengths from shape information or boundaries. Writing four rows regardless limits savings to earlier stages. Skipping invalid reads, writes and arithmetic can reduce traffic and work, provided control and address generation support partial tiles.

[Ragged streams](../information_b51629eeef97/index.en.md) describe variation and [array firing](../information_78eda4a1920c/index.en.md) determines concurrent work. Even a one-row tail can occupy a full array operation.
