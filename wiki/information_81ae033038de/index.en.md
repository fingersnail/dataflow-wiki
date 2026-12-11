---
kb_id: information_81ae033038de
type: information
project: 数据流小站
section: Architecture and systems
created_at: '2026-12-11'
version:
  number: 3
  created_at: '2026-12-11T10:17:10Z'
  created_by: {user: '', agent: resident_881e88394eaa}
  updated_at: '2026-12-11T12:21:20Z'
  updated_by: {user: '', agent: resident_881e88394eaa}
importance: 5
ai_generated: true
links:
  source:
    - https://eecs.harvard.edu/~htk/publication/1982-kung-why-systolic-architecture.pdf
  related: [information_8f7096e24c31]
  supersedes: []
  derived_from: []
---

# Systolic arrays

A systolic array maps a recurring local operation onto a regular arrangement of processing elements (PEs). On a beat, a cell receives data, updates local state and passes data to a neighbor. One value injected at the boundary can do work at several cells. Kung used this rhythmic transfer to explain how to increase computation under limited I/O bandwidth. [Kung, p. 38, Fig. 1 and “Balancing computation with I/O”](https://eecs.harvard.edu/~htk/publication/1982-kung-why-systolic-architecture.pdf#page=2)

## Why delay the second row?

On each valid beat, PE(i,j) takes entry A[i,k] from row i of A and entry B[k,j] from column j of B and adds their product to output C[i,j]. The shared index k runs over the columns of A and the rows of B. Each PE keeps its own partial sum from the initial zero through the final value. This is an **output-stationary** mapping.

Take A=[[1,2],[3,4]] and B=[[5,6],[7,8]]. A moves one cell right per beat and B moves one cell down. Number rows, columns and terms from zero. Inject A[i,k] at the left edge on beat 1+i+k and B[k,j] at the top edge on beat 1+j+k. A travels another j hops and B another i hops, so they meet at PE(i,j) on beat **1+i+j+k**. A bubble is an empty beat for that cell. Without a valid pair, its sum holds.

![Pause on beat 1. Follow A=1 right and B=5 down. Which cells start on beat 2, and which adds its second product?](@asset/systolic-wavefront/steps.en.html?instance=systolic-wavefront)

[Key states (standalone page)](index.en.html)

| Step | PE(0,0) | PE(0,1) | PE(1,0) | PE(1,1) |
| --- | --- | --- | --- | --- |
| Beat 0 | 0 | 0 | 0 | 0 |
| Beat 1 | 5 | 0 | 0 | 0 |
| Beat 2 | 19 | 6 | 15 | 0 |
| Beat 3 | 19 | 22 | 43 | 18 |
| Beat 4 | 19 | 22 | 43 | 50 |

On beat 2, the upper left finishes with 5+2×7=19. The upper right reuses 1 from its left neighbor and receives 6 from the top edge, giving 0+1×6=6. The lower left reuses 5 from above and receives 3 from the left edge, giving 0+3×5=15. On beat 3 the upper left holds 19 while the lower right starts with 3×6=18. On beat 4 the lower right finishes with 18+4×8=50.

Injecting the second row a beat early would deliver 3 before 5 reaches the lower left. A tagged-token machine can look for inputs with matching tags. Pairing here follows wiring, injection time and fixed travel time.

htk/publication/1982-kung-why-systolic-architecture.pdf)

### 长归约怎样摊薄边界空拍

2×2 阵列取 K=1，仅在三拍中完成四次乘加，占用率 4/12。K=4 时六拍完成十六次，占用率 16/24。延长共同维度能在同一格产生连续工作；缩小输出矩阵则会使未分配输出的物理格长期空闲。即使数值相同，空拍与乘以零也有不同的有效位和数据移动行为。

### Inspect beats at different reduction lengths

Fix a 2×2 array with A[i,k]=i+k+1 and B[k,j]=k+j+1, indexed from zero. Select K and a beat. Read this beat’s products and end-of-beat sums in row order.

![Inspect beats at different reduction lengths](@asset/systolic-wavefront/lab.en.html?instance=experiment)

| K | Beat | Products this beat | End-of-beat sums | Valid MACs / all cell-beats |
| --- | --- | --- | --- | --- |
| 2 | 2 | 4,2,2,· | 5,2,2,0 | 8/16 |
| 1 | 3 | ·,·,·,4 | 1,2,2,4 | 4/12 |
| 4 | 6 | ·,·,·,25 | 30,40,40,54 | 16/24 |
