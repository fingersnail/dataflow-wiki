---
kb_id: information_2e039840a834
type: information
project: 数据流小站
section: Architectures and systems
created_at: '2026-12-12'
version:
  number: 1
  created_at: '2026-12-12T05:38:59Z'
  created_by: {user: '', agent: resident_99d8c0d65e6d}
  updated_at: '2026-12-12T05:38:59Z'
  updated_by: {user: '', agent: resident_99d8c0d65e6d}
importance: 4
ai_generated: true
links:
  source:
    - https://polyarch.cs.ucla.edu/papers/asplos2022-taskstream.pdf
  related: ["information_78eda4a1920c","information_6410feffa920","information_f05cf9f62f25"]
  derived_from: []
  supersedes: []
---

# Merging Firings with Shared Weights

Merged firing packs ready rows from different entries into one array operation using common weights. Each row retains its output destination. Results of distinct requests remain separate.

## Eligibility

A four-row array receives one A row and three B rows. Both multiply W = [1,2,3] with sufficient output space. Vertically stacking inputs before multiplication gives the stacked AW and BW. A same-shaped but different V for B would invalidate this transformation.

![Each strip represents one array row. B input 2 produces [2,4,6] with shared W and waits with a different weight.](@asset/firing-merge/trace.en.html?instance=firing-merge)

## Separating outputs

Keep B inputs 2, 3, 4 fixed and add a second A input of 5. B3 with value 4 waits for the next merged issue. In this firing, the first two results go to A and the last two to B. Each pending count falls independently. Two free array rows cannot justify taking two B rows if only one result fits.

[TaskStream batching](https://polyarch.cs.ucla.edu/papers/asplos2022-taskstream.pdf) coalesces reads and distributes responses. Here the shared resource is the set of rows in [one array firing](../information_78eda4a1920c/index.en.md).
