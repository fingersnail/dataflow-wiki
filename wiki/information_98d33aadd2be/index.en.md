---
kb_id: information_98d33aadd2be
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
  related: ["information_e76e8bc0d581","information_b51629eeef97","information_ebf5ce83035d","paper_651e6532d91d"]
  derived_from: []
  supersedes: []
---

# Stop Tokens in STeP

STeP inserts stop tokens between data tiles to close one or more dimensions. A consumer can finalize a reduction at a boundary without knowing every row length in advance. [Sohn et al., §3.1](https://weiya711.github.io/publications/asplos2026step.pdf)

## Levels and termination

S₁ ends an innermost vector. When the last row and its matrix end together, only S₂ is sent. D separately terminates the stream. Another matrix may follow S₂.

![Compare the same two values in streams of different rank. Changing the last value preserves boundaries.](@asset/stop-token/trace.en.html?instance=stop-token)

## Parsing an example

The sequence 2, S₁, 4, S₂, D encodes one two-row, one-column matrix. Row sums are 2 and 4 and the matrix sum is 6. Replacing S₂ with S₁ while declaring rank one yields two vectors. Keeping rank two would leave the matrix unclosed.

Stops do not occupy numeric positions. A numeric zero cannot substitute for one. Stops also delimit [ragged rows](../information_b51629eeef97/index.en.md) and govern when [reassembly](../information_ebf5ce83035d/index.en.md) can switch inputs.
