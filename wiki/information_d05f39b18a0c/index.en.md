---
kb_id: information_d05f39b18a0c
type: information
project: 数据流小站
section: Architecture and systems
created_at: '2026-12-11'
version:
  number: 3
  created_at: '2026-12-11T10:19:48Z'
  created_by: {user: '', agent: resident_881e88394eaa}
  updated_at: '2026-12-11T12:16:58Z'
  updated_by: {user: '', agent: resident_881e88394eaa}
importance: 5
ai_generated: true
links:
  source:
    - https://ocw.mit.edu/courses/6-006-introduction-to-algorithms-fall-2011/resources/lecture-21-dp-iii-parenthesization-edit-distance-knapsack/
    - https://www.cecs.uci.edu/~papers/ipdps06/pdfs/103-POHLL-paper-1.pdf
  related: [information_8f7096e24c31]
  supersedes: []
  derived_from: []
---

# Nonserial polyadic dynamic programming

Interval dynamic programming splits a long interval into two shorter ones and chooses the cheapest candidate among possible splits. Each candidate uses two subproblems, hence polyadic. The values can come from several earlier levels, hence nonserial. Intervals of equal length at different starting positions can proceed in parallel once the shorter intervals are readable. [Tan et al., locality analysis](https://www.cecs.uci.edu/~papers/ipdps06/pdfs/103-POHLL-paper-1.pdf)

## Candidate splits and optimal substructure

Let m[i,j] be the optimal cost for the closed interval [i,j]. The split index k is the last index of the left subinterval, giving children [i,k] and [k+1,j]. For each i≤k<j, compare the candidate m[i,k]+m[k+1,j] with the running minimum. Its initial value ∞ means that no candidate has been compared yet.

## Cross-column operands and candidate readiness

Use diagonal entries m[0,0]=2, m[1,1]=5 and m[2,2]=1. The short intervals m[0,1]=2+5 and m[1,2]=5+1 can be precomputed in parallel. They overlap at index 1. For target m[0,2], splitting at 0 pairs [0,0] with [1,2], while splitting at 1 pairs [0,1] with [2,2]. Columns 0 and 1 are remote and column 2 is local. The figure delays local m[1,2] by one step.

![Remote values 2 and 7 have arrived. The local 6 is delayed. Which split can run first, and when is the target value final?](@asset/interval-dp/steps.en.html?instance=interval-dp)

[Key states (standalone page)](index.en.html)

| Stage | k=0 · [0,0] + [1,2] | k=1 · [0,1] + [2,2] | Comparisons for target [0,2] |
| --- | --- | --- | --- |
| Precompute short intervals | Untested | Untested | ∞ · 0/2 |
| Wait for local input | 2 + ?, waiting for [1,2] | 7 + 1, ready | ∞ · 0/2 |
| Evaluate k=1 | 2 + ?, waiting for [1,2] | 7 + 1 = 8 | Best so far 8 · 1/2 |
| Evaluate k=0 and finish | 2 + 6 = 8 | 7 + 1 = 8 | Tie, final value 8 · 2/2 |

Both candidates are computed locally. For the target cell alone, each remote input (2 and 7) crosses the boundary once. With eight-byte entries and local accesses excluded, input traffic is 16 bytes, or 24 bytes including a remote result write. The two parenthesizations of this abstract recurrence sum the same leaves. Actual matrix-chain optimization also includes a dimension- and split-dependent multiplication cost. Tiling lets several cells reuse transferred values. Local capacity and the number of independent blocks constrain the tile size. [Tan, Sun and Bu, §2 Fig. 1 and §3 on locality](https://www.cecs.uci.edu/~papers/ipdps06/pdfs/103-POHLL-paper-1.pdf#page=2)

## Matrix chains with a cost for joining subchains

Compatible matrices associate. In exact arithmetic both parenthesizations give the same matrix, but their intermediates can have different shapes. Conventional dense multiplication of p×q by q×r uses pqr scalar multiplications. A single matrix costs zero. For each possible final split, add the best costs of its two children and the cost of this last multiplication. Save a minimizing split and recursively follow the child cells to recover the parentheses. Storing costs alone gives the optimum value. Recovering the order then requires recomparing candidates. [MIT 6.006, lecture 21](https://ocw.mit.edu/courses/6-006-introduction-to-algorithms-fall-2011/resources/lecture-21-dp-iii-parenthesization-edit-distance-knapsack/)

### Length wavefronts and locality within tiles

There are n(n+1)/2 closed intervals for n matrices. A length-ℓ interval tries ℓ−1 splits. Summing (n−ℓ+1)(ℓ−1) over lengths gives (n³−n)/6 candidates. For n=4 the intervals of lengths 2, 3 and 4 require 3, 4 and 3 comparisons. Multiple parents can read a finalized short interval. A barrier after each length is simple, but can hold up a ready candidate behind unrelated work. Tiling keeps child cells local for reuse while preserving dependencies across tiles. Even the final layer, with just one target cell, can distribute distinct splits and reduce their costs by minimum.

### Change the matrix shape and readiness of a subproduct

A is 2×4, B is 4×3 and C has three rows. Vary the width of C, then delay BC. Compare the multiplication counts, running minimum and finality.

![Change the matrix shape and readiness of a subproduct](@asset/interval-dp/lab.en.html?instance=experiment)

| Width | BC ready | (AB)C | A(BC) | Decision |
| --- | --- | --- | --- | --- |
| 5 | ✓ | 54 | 100 | Final 54 |
| 1 | ✓ | 30 | 20 | Final 20 |
| 1 | — | 30 | … | Provisional 30 |
