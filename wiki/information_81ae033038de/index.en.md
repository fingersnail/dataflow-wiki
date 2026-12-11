---
kb_id: information_81ae033038de
type: information
project: 数据流小站
section: Architecture and systems
created_at: '2026-12-11'
version:
  number: 5
  created_at: '2026-12-11T10:17:10Z'
  created_by: {user: '', agent: resident_881e88394eaa}
  updated_at: "2026-12-11T12:34:30Z"
  updated_by: {user: '', agent: resident_881e88394eaa}
importance: 5
ai_generated: true
links:
  source:
    - https://eecs.harvard.edu/~htk/publication/1982-kung-why-systolic-architecture.pdf
    - https://arxiv.org/pdf/1704.04760
  related: [information_8f7096e24c31, information_b1f86ec58c43, information_fee78f936173]
  supersedes: []
  derived_from: []
---

# Systolic arrays

A systolic array distributes a computation across regularly connected cells. Data enter at the boundary and pass between neighbors for repeated local use. One boundary injection can therefore serve several cells. The example below chooses a lockstep two-dimensional multiply, one hop per beat and one resident output sum per cell. [Kung, Fig. 1](https://eecs.harvard.edu/~htk/publication/1982-kung-why-systolic-architecture.pdf#page=2)

Here each cell keeps one output sum. The first-generation TPU illustrates a different mapping. It loads weights from above and reuses them as activations enter from the left. [Jouppi et al., Fig. 4](https://arxiv.org/pdf/1704.04760#page=4)

## Predict a beat from the previous exits

Take A=[[1,2],[3,4]] and B=[[5,6],[7,8]]. Each cell is a processing element (PE). Its Σ is the running sum for one output entry. With output positions fixed, A travels right and B down. Three pairs meet on beat 2: the new 2 and 7 meet at upper left, while the previous 1 moves right to meet 6 and the previous 5 moves down to meet 3. The bottom-right cell waits another beat. Changing 1 to zero still delivers a valid pair to the upper-right cell and consumes a MAC there, with zero product. [Kung on boundary reuse; timing diagram is a worked example](https://eecs.harvard.edu/~htk/publication/1982-kung-why-systolic-architecture.pdf#page=2)

![Where do the 1 and 5 from the upper-left cell go on beat 2?](@asset/systolic-wavefront/beat-two.en.svg)

A one-dimensional filter can also use neighbor links. Let each of two stages retain a different tap. A sample visits both and contributes its two weighted products to different output positions; accumulation must align terms for the same output. Boundary reuse and short links are common to both arrays. The choice of which weight, sample or partial sum stays local can change. [Kung](https://eecs.harvard.edu/~htk/publication/1982-kung-why-systolic-architecture.pdf#page=2)

## Mapping a recurrence to space and time

For matrix multiplication start with the recurrence Cᵏ⁺¹[i,j] = Cᵏ[i,j] + A[i,k] × B[k,j], with C⁰[i,j] = 0. It names three loop indices. Assign (i,j) to a cell and k to successive beats. Now the recurrence edge carrying C stays at one cell, the uses of A[i,k] lie on one row, and the uses of B[k,j] lie on one column. Registers between adjacent cells account for the time taken to reach the next use. A different assignment of loop indices to cells and beats would implement the same mathematical operation with different traffic.

## Why delay the second row?

On each valid beat, PE(i,j) takes entry A[i,k] from row i of A and entry B[k,j] from column j of B and adds their product to output C[i,j]. The shared index k runs over the columns of A and the rows of B. Each PE keeps its own partial sum from the initial zero through the final value. This is an **output-stationary** mapping.

A moves one cell right per beat and B moves one cell down. Number rows, columns and terms from zero. Inject A[i,k] at the left edge on beat 1+i+k and B[k,j] at the top edge on beat 1+j+k. A travels another j hops and B another i hops, so they meet at PE(i,j) on beat **1+i+j+k**. A bubble is an empty beat for that cell. Without a valid pair, its sum holds.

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

## How many beats does one tile take?

An R-by-S array holding one output per cell performs R×S×K valid multiply-accumulates (MACs) when each output has K terms. The first output finishes on beat K. The bottom-right cell finishes R+S−2 beats later. In the 2×2 example with K=2, the counts of active cells over the four beats are 1, 3, 3 and 1: eight MACs altogether. Three cells are idle at the beginning because the first operands are on their way; three are idle at the end because the last operands have passed through them.

| Isolated tile | Final accumulation beat | Valid MACs / available cell-beats |
| --- | --- | --- |
| Full array, no stalls | K+R+S−2 | RSK / [RS(K+R+S−2)] |
| 2×2, K=1 | 3 | 4/12 |
| 2×2, K=4 | 6 | 16/24 |

A cell-beat is the opportunity for one PE to work for one beat. A sufficiently long K gives a middle interval in which every cell computes. The table starts with the first injection and ends with the last local accumulation. Preparing inputs, reading out outputs and loading the next tile take resources outside this interval. If hardware streams the next tile as each accumulator becomes free, consecutive wavefronts can overlap. One tile's latency therefore does not by itself give the initiation interval for a sequence of tiles or the rate at which completed results can be written back.

## Valid bits and operand pairing

Zero is a valid operand. A bubble marks an invalid position and must leave the sum alone. In a fixed schedule, a valid bit can follow the same register path as its value. To insert a gap before term k, delay all boundary injections for this and subsequent terms by one beat on **both** input streams, keeping their original offsets. The gap travels through the array, and all outputs still match the matrix product. Delaying just one row of A while B continues to move can instead pair A[i,k] with B[k+1,j]. Testing whether both inputs contain a number cannot repair such a mismatch. A stall must hold the affected streams and state together, or buffering must retain unmatched operands until the correct pair is available.

Choose the input timing and inspect the upper-left cell on beat 2. In the one-sided delay model, B keeps moving down its column. Each cell can buffer a local copy until the A with the matching k arrives. With the default matrices, the next two beats use one boundary delivery of B[1,0].

| Beat | New input at PE(0,0) | B pairing port | Local calculation | Active MACs across the array |
|---|---|---|---|---|
| 2 | B[1,0]=7 | Holds 7 for A[0,1] | Sum stays 5 | 2 |
| 3 | A[0,1]=2 | Supplies the saved 7 | 5 + 2×7 = 19 | 2 |

Select on-time inputs and change A[0,1] to 0. On beat 2 the upper-left sum is also 5, but all three pairs are valid. The upper-left cell executes 0×7.

![Edit A and B and inspect the grid and reduction index on every beat](@asset/systolic-wavefront/lab.en.html?instance=experiment)

## Boundary bandwidth, tiling and a real implementation

At full occupancy the left edge can require R new A values per beat and the top edge S new B values. The interior can perform RS MACs in that beat because each A continues right and each B continues down. Neighbor transfers replace many longer-distance reads. Increasing the number of cells only helps when the boundaries can supply the schedule. [Kung, balancing computation with I/O](https://eecs.harvard.edu/~htk/publication/1982-kung-why-systolic-architecture.pdf)

Some physical cells can be idle for a whole edge tile. For example, a 1×2 output on a 2×2 array needs only its first row. Splitting a long reduction across several input tiles has a different cost: each unfinished output must stay local between tiles or be written out and read back. Accumulator width and writeback bandwidth affect that choice.

The first-generation Google TPU used another schedule. Its 256×256 array of 8-bit MACs preloaded weights from above, received activations from the left, computed along a diagonal wavefront and delivered results to 32-bit accumulators below the array. Both designs exploit neighboring transfers, but different values stay local. **Systolic** describes how values travel through the cells. **Output stationary** and **weight stationary** name a choice about which values remain local. Convolution offers another choice: compute a row contribution in a PE and reduce it with contributions from other PEs. [Jouppi et al., Figs. 1, 2 and 4](https://arxiv.org/pdf/1704.04760#page=4) · [First-generation TPU matrix unit](information_b1f86ec58c43) · [Eyeriss and row-stationary dataflow](information_fee78f936173)
