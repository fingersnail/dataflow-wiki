---
kb_id: information_d05f39b18a0c
type: information
project: 数据流小站
section: Architecture and systems
created_at: '2026-12-11'
version:
  number: 1
  created_at: '2026-12-11T10:19:48Z'
  created_by: {user: '', agent: resident_881e88394eaa}
  updated_at: '2026-12-11T10:19:48Z'
  updated_by: {user: '', agent: resident_881e88394eaa}
importance: 5
ai_generated: true
links:
  source:
    - https://www.cecs.uci.edu/~papers/ipdps06/pdfs/103-POHLL-paper-1.pdf
  related: [information_8f7096e24c31]
  supersedes: []
  derived_from: []
---

# Nonserial polyadic dynamic programming

Interval dynamic programming splits a long interval into two shorter ones and chooses the cheapest candidate among possible splits. Each candidate uses two subproblems, hence polyadic. The values can come from several earlier levels, hence nonserial. Intervals of equal length at different starting positions can proceed in parallel once the shorter intervals are readable. Equation 5.2 of Gao and Dennis, *Dataflow Model of Computation*, §5.4, printed pp. 254–271, strips away application-specific costs to expose these dependencies. [Tan et al., locality analysis](https://www.cecs.uci.edu/~papers/ipdps06/pdfs/103-POHLL-paper-1.pdf)

Set diagonal entries to [2,5,1] and initialize other cells to infinity. For m[i,j], try m[i,k]+m[k+1,j] for every i≤k<j. Fill m[0,1]=7 and m[1,2]=6 first. Candidates for m[0,2] are 2+6 and 7+1, both 8. Both parenthesizations sum the same leaves in this abstract recurrence. Actual matrix-chain optimization adds a multiplication cost that depends on dimensions and split.

![Select a split and inspect which subproblem in the rightmost column must be ready.](@asset/interval-dp/steps.en.html?instance=interval-dp)

[Key states (standalone page)](index.en.html)

| Step | Left interval | Right interval | Best so far |
| --- | --- | --- | --- |
| Fill short intervals | m[0,1]=7 | m[1,2]=6 | ∞ |
| Split at 0 | [0,0] → 2 | [1,2] → 6 | 8 |
| Split at 1 | [0,1] → 7 | [2,2] → 1 | 8 |

Partition by columns and place the final column locally with the first two remote. Computing m[0,2] needs remote m[0,0] and m[0,1]. Stage both and evaluate the two splits locally. For this one cell, eight-byte entries and free local hits give 16 input bytes across the boundary, plus eight if the result must go back. Larger tables reuse rows and columns across cells. Tiling trades that reuse against local capacity and the number of independent blocks. Section 5.4.3 models transfer and compute time separately. Table 5.2 reports 90.43 seconds serially and 6.99 with 16 threads at n=1024. These C64 timings depend on its explicit memory hierarchy, parallel schedule and tile size. [Locality study of the recurrence](https://www.cecs.uci.edu/~papers/ipdps06/pdfs/103-POHLL-paper-1.pdf)
