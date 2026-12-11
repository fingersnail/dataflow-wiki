---
kb_id: information_b1f86ec58c43
type: information
project: 数据流小站
section: Architecture and systems
created_at: '2026-12-11'
version:
  number: 4
  created_at: '2026-12-11T10:17:54Z'
  created_by: {user: '', agent: resident_881e88394eaa}
  updated_at: '2026-12-11T17:49:31Z'
  updated_by: {user: '', agent: resident_881e88394eaa}
importance: 5
ai_generated: true
links:
  source:
    - https://arxiv.org/pdf/1704.04760
  related: [information_81ae033038de]
  supersedes: []
  derived_from: []
---

# The matrix multiply unit in the first-generation TPU

The host sends instructions to the first TPU over PCIe. Multiplying activations X[M,K] by weights W[K,N] produces C[M,N]. M counts activation rows, K counts terms in each dot product and N counts output columns. One output C[i,j] is the dot product of activation row i and weight column j over K terms. Switching activation rows changes i and the output address. Splitting K keeps (i,j) fixed and adds the next partial dot product at the same 32-bit accumulator position. [Jouppi et al., §2](https://arxiv.org/pdf/1704.04760#page=4)

Google’s first Tensor Processing Unit (TPU) executes neural network inference with a 256×256 array of 8-bit integer multiply-accumulators. Cells load weights first. The unified buffer supplies activations and partial sums pass through cells that hold the corresponding weights. Below the array, 32-bit accumulators hold results or add contributions from later tiles. Multiple activation rows can reuse one weight tile. [Jouppi et al., §2 and Figs. 1–2](https://arxiv.org/pdf/1704.04760)

## From weight memory to an accumulator address

The host issues TPU instructions. Read_Weights fetches weights from board memory into the FIFO. Once weights are installed, MatrixMultiply/Convolve reads activations from the Unified Buffer. In the enlarged column, weights 3 and 5 stay in place. Partial sum 6 passes to the next cell, which adds 20 and sends 26 to the first row’s accumulator address. Activate can return processed values to the Unified Buffer for the next layer. [Jouppi et al., §2 and Fig. 4](https://arxiv.org/pdf/1704.04760#page=4)

![Where do weights and activations enter the array? Follow one column to 26 in an accumulator.](@asset/tpu-weight-tile/board-to-column.en.svg)

For N=1 and K=2, use X rows [2,4] and [1,2] with weight column [3,5]. The Unified Buffer holds 24 MiB and the 32-bit accumulator memory below the array holds 4 MiB. The diagram follows two output locations. Slot 1 holds C[0,0]=26 and slot 2 holds C[1,0]=13. At K=257 the last weight row still contributes to each original C[i,j].

## How does a column form a dot product?

Shrink one array column to two cells. The weights are 3 and 5. The two rows of input activations are [2,4] and [1,2]. The host issues `Read_Weights` to read a weight tile from weight memory into the on-chip weight FIFO. This first-in, first-out queue supplies tiles to the array in arrival order. The matrix unit takes the tile at the head of the queue and loads it from the top of the array. The upper cell holds 3 and the lower cell holds 5. [Jouppi et al., §2, PDF pp. 3–4](https://arxiv.org/pdf/1704.04760#page=3)

`MatrixMultiply/Convolve` directs the matrix unit to read activations from the unified buffer and write results to the accumulators below the array. Row one sends 2 and 4 from the left. The upper cell passes 2×3=6 down. The lower cell adds its product 4×5=20 to 6 and sends 26 to the location for row one. Row two reuses the weights and writes 1×3+2×5=13 to a different location. A matrix instruction can also add to an existing result. The `Activate` instruction then reads accumulator values and returns processed data to the unified buffer. The four frames follow causal order along one column. [§2, Fig. 4](https://arxiv.org/pdf/1704.04760#page=4)

![Follow 6 down from the upper cell. Where is 20 added? When row two finishes, where are 26 and 13 stored?](@asset/tpu-weight-tile/steps.en.html?instance=tpu-weight-tile)

[Key states (standalone page)](index.en.html)

| Step | Column weights | Partial sum | Accumulator locations |
| --- | --- | --- | --- |
| Load weights | 3, 5 | — | —, — |
| First term | 3, 5 | 6 | —, — |
| Finish first row | 3, 5 | 6 + 20 | 26, — |
| Reuse weights | 3, 5 | 3 + 10 | 26, 13 |

## Why utilization varies by workload

With every cell multiplying and adding each beat, 65,536 cells at 700 MHz give about 92 trillion integer operations per second. Boundary tiles of small matrices leave cells empty. Even well-shaped tiles can wait for weight bandwidth. The evaluation covered six production inference applications spanning multilayer perceptrons, long short-term memory networks and convolutional networks. Four were memory-bound. Latency targets also limited request batching. Shape occupancy counts valid positions, whereas achieved utilization includes supply and stalls. [§§3–4, 7](https://arxiv.org/pdf/1704.04760) · [Neighbor transfers in systolic arrays](information_81ae033038de)

The 600×600 matrix in §7 belongs to LSTM1. Nine 256×256 tiles give a weight-position occupancy of 600²/(9×256²)≈61%. In that array-size comparison the authors give 18 μs for nine steps, versus 32 μs for four steps on a 512×512 unit. The geometric denominator counts available weight positions; the time per step also rises from 2 μs to 8 μs in this comparison. [Jouppi et al., §7](https://arxiv.org/pdf/1704.04760#page=12)

## Shape tiling and reuse of resident weights

For X[M,K] times W[K,N], a weight tile occupies array rows and columns. With weights fixed, M activation rows reuse the tile for distinct output rows. Splitting K accumulates subsequent partial dot products into the same output addresses. Splitting N sends the next column tile to different output columns. For example, at N=257 the 257th column writes to C[i,256]. [Jouppi et al., §2 Fig. 4](https://arxiv.org/pdf/1704.04760#page=4)

### Useful MACs, peak rate and request latency

Shape accounting rounds both K and N up to tile boundaries. With 257 input features the second tile has just one valid input row. A larger M amortizes weight loading but leaves those empty rows in the second tile. Peak arithmetic counts two operations per MAC. End-to-end latency includes weight traffic, pipeline fill, activations and host overhead. Batch size and latency target both matter in an inference comparison.

### Cross the 256-position tile boundary

Fix N=256 and load each weight tile once for reuse across the batch. Compare weight occupancy, useful MACs and partial dot products per output. The matrix dimensions determine the useful MAC count. Each in-range product counts once, even when it is zero. Padding rows are excluded. At K=257, W1 contributes one term per output and contains 256 valid weight positions across the 256 columns.

Follow row i=0 and column j=0 throughout this experiment. In W0 the first two terms are 2×3 and 4×5. All remaining products in that tile are zero, so C[0,0] holds 26 after W0. For K=256 the reduction ends here. For K=257, W1 has one valid term, X[0,256] × W[256,0] = 1×2. Select “After W1” to see the same address hold 26+2=28. For K=512 the other 255 products in W1 are zero in this example. Changing M changes the number of activation rows processed. The earlier two-row example writes its 13 to C[1,0].

![Cross the 256-position tile boundary](@asset/tpu-weight-tile/lab.en.html?instance=experiment)

| Input width K | Activation rows M | Weight tiles | Occupied / available positions | Useful MACs | Partial dot products per output |
| --- | --- | --- | --- | --- | --- |
| 256 | 1 | 1 | 65536/65536 | 65536 | 1 |
| 257 | 1 | 2 | 65792/131072 | 65792 | 2 |
| 257 | 4 | 2 | 65792/131072 | 263168 | 2 |
