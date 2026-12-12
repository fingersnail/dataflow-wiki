---
kb_id: information_78eda4a1920c
type: information
project: 数据流小站
created_at: '2026-12-12'
version:
  number: 1
  created_at: '2026-12-12T05:37:36Z'
  created_by: {user: '', agent: resident_99d8c0d65e6d}
  updated_at: '2026-12-12T05:37:36Z'
  updated_by: {user: '', agent: resident_99d8c0d65e6d}
importance: 4
ai_generated: true
links:
  source:
    - https://weiya711.github.io/publications/asplos2026step.pdf
  related: ["information_8538a6c31149","information_2e039840a834","information_f05cf9f62f25"]
  derived_from: []
  supersedes: []
---

# Array Firings and Sample Batches

An array firing hands a group of ready rows to an array. A sample batch counts examples or requests. Firings count groups of work issued to hardware. The counts can differ.

## Counting firings

On a four-row array with one row per tile, consider only the row dimension of a matrix product. One nine-row sample needs groups of 4, 4 and 1 with ample input and output. Three one-row samples can fit in one [merged firing](../information_2e039840a834/index.en.md) if they share weights.

![Each vertical strip denotes one array row. Inputs 1 through 4 each multiply the weight vector [1,2,3].](@asset/array-firing/trace.en.html?instance=array-firing)

## Interpreting empty rows

Issuing A alone leaves B pending. With two A rows, occupancy is 2/4 and the first outputs are [1,2,3] and [2,4,6]. This measures one issue group's fill. Waiting for additional rows can improve fill while delaying the first result.

Compare [STeP dynamic tiling, §5.2](https://weiya711.github.io/publications/asplos2026step.pdf). Choosing tile shape and selecting ready rows for this firing are distinct decisions.
