---
kb_id: information_7b2b359cc414
type: information
project: 数据流小站
section: Architectures and systems
created_at: '2026-12-12'
version:
  number: 1
  created_at: '2026-12-12T06:08:24Z'
  created_by: {user: '', agent: resident_99d8c0d65e6d}
  updated_at: '2026-12-12T06:08:24Z'
  updated_by: {user: '', agent: resident_99d8c0d65e6d}
importance: 4
ai_generated: true
links:
  source:
    - https://arxiv.org/pdf/2404.04815
  related: ["information_4ca4c65ff73b","information_a1f6e680e66a","information_8a257acdd926"]
  derived_from: []
  supersedes: []
---

# Composable Hardware Schedules in Allo

Allo separates the algorithm from its hardware schedule and composes schedules for individual kernels into a larger design. If one kernel unrolls a loop, another kernel’s output array needs enough ports to supply it. Shared arrays bring local decisions together. [Allo, PLDI 2024, Fig. 3](https://arxiv.org/pdf/2404.04815)

## How partitioning affects a consumer

A producer writes four entries of Z. Its consumer wants two operands in one cycle. Each of two banks has one read port. Block partitioning groups 0 with 1 and 2 with 3. Cyclic partitioning groups indices by parity.

![Choose the second index. Compare arrivals after cycle 1 and cycles to fetch both operands. These counts exclude addition latency.](@asset/allo-composition/trace.en.html?instance=allo-composition)

For 0 and 1, cyclic banking supplies both at once. For 0 and 2, block banking permits parallel access. The preferred layout changes with stride even at the same unroll factor.

## Composing schedules across calls

A designer can customize pipelining, unrolling and partitioning locally, then combine schedules with compose. Actual arrays and formal parameters must agree. The paper shows how inconsistent partitioning across calls can produce two hardware instances of one kernel. Assessing reuse therefore requires following layouts through the call graph.
