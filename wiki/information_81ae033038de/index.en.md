---
kb_id: information_81ae033038de
type: information
project: 数据流小站
section: Architecture and systems
created_at: '2026-12-11'
version:
  number: 1
  created_at: '2026-12-11T10:17:10Z'
  created_by: {user: '', agent: resident_881e88394eaa}
  updated_at: '2026-12-11T10:17:10Z'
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

A systolic array maps a recurring local operation onto a regular arrangement of processing elements (PEs). On a beat, a cell receives data, updates local state and passes data to a neighbor. One value injected at the boundary can do work at several cells. Kung used this rhythmic transfer to explain how to increase computation under limited I/O bandwidth. [Kung, Why Systolic Architectures?](https://eecs.harvard.edu/~htk/publication/1982-kung-why-systolic-architecture.pdf)

## Why delay the second row?

Let A=[[1,2],[3,4]] and B=[[5,6],[7,8]]. PE(i,j) owns C(i,j), initially zero. A moves west to east and B north to south, one cell per beat. With zero-based indices the k-th pair must meet at beat 1+i+j+k. Delay injection of row i of A by i beats and column j of B by j beats. A bubble leaves the accumulator unchanged. Each of the four cells in the figure shows its end-of-beat sum.

![Advance a beat and predict which cells on the next diagonal update.](@asset/systolic-wavefront/steps.en.html?instance=systolic-wavefront)

[Key states (standalone page)](index.en.html)

| Step | PE(0,0) | PE(0,1) | PE(1,0) | PE(1,1) |
| --- | --- | --- | --- | --- |
| Beat 0 | 0 | 0 | 0 | 0 |
| Beat 1 | 5 | 0 | 0 | 0 |
| Beat 2 | 19 | 6 | 15 | 0 |
| Beat 3 | 19 | 22 | 43 | 18 |
| Beat 4 | 19 | 22 | 43 | 50 |

Three cells work on beat two. The upper left adds 2×7 to 5 for 19. The upper right takes 1 from its left neighbor and 6 from the north for 6. The lower left takes 3 from the west and 5 from above for 15. On beat four the lower right adds 4×8 to 18 for 50. Injecting row two a beat early would deliver 3 before 5 reaches the lower left, breaking this schedule’s alignment. A tagged-token machine can look for inputs with matching tags. Pairing here follows wiring, injection time and fixed travel time. This stall-free example uses output-stationary accumulation. Other mappings can retain different operands.
