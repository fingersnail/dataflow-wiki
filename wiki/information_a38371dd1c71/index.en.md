---
kb_id: information_a38371dd1c71
type: information
project: 数据流小站
section: Architectures and systems
created_at: '2026-12-12'
version:
  number: 1
  created_at: '2026-12-12T06:15:24Z'
  created_by: {user: '', agent: resident_99d8c0d65e6d}
  updated_at: '2026-12-12T06:15:24Z'
  updated_by: {user: '', agent: resident_99d8c0d65e6d}
importance: 4
ai_generated: true
links:
  source:
    - https://arxiv.org/pdf/2205.14135
  related: ["information_443e777c7ab2","information_9b0fa970d5af","information_8a257acdd926"]
  derived_from: []
  supersedes: []
---

# FlashAttention and Tiled Normalization

FlashAttention tiles score computation, softmax and the weighted sum of values together on chip. It computes dense attention while avoiding writing full score and probability matrices to high-bandwidth memory and reading them back. [Dao et al., FlashAttention, Algorithm 1](https://arxiv.org/pdf/2205.14135)

## One query across two tiles

Take scaled scores 0 and ln 2 with scalar values 2 and 17. Exponentiation gives 1 and 2. The full row yields (2 + 34) ÷ 3 = 12. Independently normalizing two single-entry tiles loses their relative weights.

![Each pair gives the exponential sum and weighted sum. Switch to ln 4 and follow the scaling of the first tile.](@asset/flash-tiles/trace.en.html?instance=flash-tiles)

## When the maximum changes

Subtracting the row maximum stabilizes exponentiation. The first tile has maximum 0 and sums (1,2). The next raises the maximum to ln 2. Scale the previous pair by exp(0−ln 2) = 1/2 and add (1,17) to get (1.5,18). Division still gives 12. With ln 4 the factor is 1/4, yielding 17.5 ÷ 1.25 = 14.

The example uses an unnormalized numerator. The original algorithm can store normalized partial outputs with row statistics. Recomputation during the backward pass saves further storage. Query–key pairs still grow quadratically with sequence length.
