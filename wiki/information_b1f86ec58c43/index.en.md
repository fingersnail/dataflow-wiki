---
kb_id: information_b1f86ec58c43
type: information
project: 数据流小站
section: Architecture and systems
created_at: '2026-12-11'
version:
  number: 1
  created_at: '2026-12-11T10:17:54Z'
  created_by: {user: '', agent: resident_881e88394eaa}
  updated_at: '2026-12-11T10:17:54Z'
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

Google’s first Tensor Processing Unit (TPU) executes neural network inference with a 256×256 array of 8-bit integer multiply-accumulators. Cells load weights first. The unified buffer supplies activations and partial sums pass through cells that hold the corresponding weights. Below the array, 32-bit accumulators hold results or add contributions from later tiles. Multiple activation rows can reuse one weight tile. [Jouppi et al., §2 and Figs. 1–2](https://arxiv.org/pdf/1704.04760)

## How does a column form a dot product?

Shrink one column to two cells holding weights 3 and 5. The host issues instructions. Read_Weights brings weights from weight memory into a FIFO and the matrix multiply instruction uses the loaded tile. For activation row [2,4], the upper cell produces 6 and the lower adds 20. The accumulator receives 26. Row [1,2] reuses the weights and produces a distinct output of 13. MatrixMultiply/Convolve can accumulate into existing results. An activation instruction reads accumulators and sends processed values back to the unified buffer. The figure shows causal order along one column. [§2, instructions and systolic execution](https://arxiv.org/pdf/1704.04760)

![Keep weights fixed and advance two activation rows. Check that the outputs occupy distinct accumulator locations.](@asset/tpu-weight-tile/steps.en.html?instance=tpu-weight-tile)

[Key states (standalone page)](index.en.html)

| Step | Column weights | Partial sum | Accumulator locations |
| --- | --- | --- | --- |
| Load weights | 3, 5 | — | —, — |
| First term | 3, 5 | 6 | —, — |
| Finish first row | 3, 5 | 6 + 20 | 26, — |
| Reuse weights | 3, 5 | 3 + 10 | 26, 13 |

## Why utilization varies by workload

With every cell multiplying and adding each beat, 65,536 cells at 700 MHz give about 92 trillion integer operations per second. Boundary tiles of small matrices leave cells empty. The paper’s 600×600 weight matrix spans 3×3 tiles, about 61% occupancy by weight positions alone (600²/768²). Even well-shaped tiles can wait for weight bandwidth. The evaluation covered six production inference applications spanning multilayer perceptrons, long short-term memory networks and convolutional networks. Four were memory-bound. Latency targets also limited request batching. Shape occupancy counts valid positions, whereas achieved utilization includes supply and stalls. [§§3–4, 7](https://arxiv.org/pdf/1704.04760) · [Neighbor transfers in systolic arrays](information_81ae033038de)
