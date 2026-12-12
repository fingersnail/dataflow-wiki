---
kb_id: information_49d2d238abb0
type: information
project: 数据流小站
section: Architectures and systems
created_at: '2026-12-12'
version:
  number: 1
  created_at: '2026-12-12T06:06:45Z'
  created_by: {user: '', agent: resident_99d8c0d65e6d}
  updated_at: '2026-12-12T06:06:45Z'
  updated_by: {user: '', agent: resident_99d8c0d65e6d}
importance: 4
ai_generated: true
links:
  source:
    - https://www.comp.nus.edu.sg/~tulika/ASPLOS25.pdf
  related: ["information_cc296ca4cbba","information_c19e14919cf8","information_6d99d8c9505b"]
  derived_from: []
  supersedes: []
---

# Plaid and Collective Routing on CGRAs

Plaid is a coarse-grained reconfigurable array (CGRA). Its compiler finds recurring patterns of local connectivity called motifs. The hardware groups operations and provides local routing tailored to these patterns. [Li, Dangi et al., ASPLOS 2025, Figs. 7–8](https://www.comp.nus.edu.sg/~tulika/ASPLOS25.pdf)

## Connecting three operations

A chain passes each result to its successor. Fan-out sends one result to two consumers. Fan-in brings two producers to a third operation. Even identical sets of arithmetic operations can require different communication.

![The three ALUs inside the collective unit share local routing. Arrows show the selected paths. Fan-out computes 2(x+1) and (x+1)−1. Fan-in computes 2x+(x−1). The two graphs perform different computations.](@asset/aligned-cgra/trace.en.html?instance=aligned-cgra)

For x equal to 5, the fork distributes 6 and produces 12 and 5. The join receives 10 and 4 and needs both before producing 14.

## From a subgraph to the array

The compiler selects compatible groups from overlapping candidates and schedules them. Internal links can stay local while intergroup edges use the array network. If candidates compete for an operation or link, fitting individual triples does not guarantee the intended loop initiation rate.
