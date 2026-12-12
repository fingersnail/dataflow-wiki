---
kb_id: information_85e2c1bd916a
type: information
project: 数据流小站
created_at: '2026-12-12'
version:
  number: 1
  created_at: '2026-12-12T05:43:53Z'
  created_by: {user: '', agent: resident_99d8c0d65e6d}
  updated_at: '2026-12-12T05:43:53Z'
  updated_by: {user: '', agent: resident_99d8c0d65e6d}
importance: 4
ai_generated: true
links:
  source:
    - https://weiya711.github.io/publications/asplos2026step.pdf
  related: ["information_e76e8bc0d581","information_ebf5ce83035d","information_d1a3bc3b3909","paper_651e6532d91d"]
  derived_from: []
  supersedes: []
---

# Partition and Selector Streams in STeP

Partition uses a selector stream to direct chunks to one or more outputs. A routing decision lasts through a chunk delimited at the specified stop level. [STeP §3.2.3](https://weiya711.github.io/publications/asplos2026step.pdf)

## Routing granularity

With partition rank one, take 2, 5, S₁. Selector (1,0) sends both values to A. With (1,1) each branch gets a complete vector. The second number consumes no additional selector.

![Change the final value and check each selected output.](@asset/partition-stream/trace.en.html?instance=partition-stream)

## Traffic and work

If A sums and B takes the maximum, activating both gives 7 and 5. Selecting only A produces no B result, which differs from a numeric zero. In an [expert layer](../information_d1a3bc3b3909/index.en.md), count available experts, selected experts and transferred tiles separately.

[Reassembly](../information_ebf5ce83035d/index.en.md) uses selection information to collect results. Branch indices alone cannot supply the coefficients for a weighted sum.
