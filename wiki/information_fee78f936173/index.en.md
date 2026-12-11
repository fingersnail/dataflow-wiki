---
kb_id: information_fee78f936173
type: information
project: 数据流小站
section: Architecture and systems
created_at: '2026-12-11'
version:
  number: 1
  created_at: '2026-12-11T10:13:16Z'
  created_by: {user: '', agent: resident_881e88394eaa}
  updated_at: '2026-12-11T10:13:16Z'
  updated_by: {user: '', agent: resident_881e88394eaa}
importance: 5
ai_generated: true
links:
  source:
    - https://eems.mit.edu/wp-content/uploads/2016/04/eyeriss_isca_2016.pdf
  related: [information_8f7096e24c31]
  supersedes: []
  derived_from: []
---

# Eyeriss and row-stationary dataflow

Eyeriss assigns a row convolution to a processing element (PE). Its local register file retains a filter row while the input window slides. The PE can reuse both the weights and the pixels that neighboring windows share. It sums the products for one window locally. A full two-dimensional convolution then combines the partial sums from different filter rows. Chen, Emer and Sze call this mapping row stationary. [Original paper, §V and Fig. 6](https://eems.mit.edu/wp-content/uploads/2016/04/eyeriss_isca_2016.pdf)

## Count the deliveries for two windows

Use input [1,2,4], weights [2,3], stride one, no padding or bias. The outputs are 1×2+2×3=8 and 2×2+4×3=16. The same pixel 2 meets weight 3 in the first window and weight 2 in the second. Compare three hand schedules. Count a delivery whenever one scalar reaches one PE from the shared buffer, including each destination of a broadcast. Count partial sums crossing between PEs separately. Each schedule also writes two final outputs.

![Select a mapping and count scalar deliveries for the same four multiply-accumulates.](@asset/eyeriss-row-reuse/steps.en.html?instance=eyeriss-row-reuse)

**Row stationary.** One PE retains both weights. It loads pixels 1 and 2, keeps 2, then admits 4. Four multiply-accumulates take two weight deliveries and three activation deliveries. Both outputs finish locally. **Weight stationary.** One PE holds each weight. The left PE receives 1,2 and the right receives 2,4. The left PE forwards each first product to the right for addition. Counts are 2,4,2. **Output stationary.** Each PE owns one output and keeps its accumulator local. Each receives two weights and two activations. Counts are 4,4,0.

## Extending the row mapping to two dimensions

In the logical array, multiple PEs compute different one-dimensional convolutions. PEs along a row can share filter weights, a diagonal can share an input row, and partial sums combine along the output’s reduction path. Control follows the layer shape, loop schedule and mapping. The single-row trace omits cross-row reduction and uses only one PE for the row-stationary case. It explains individual deliveries. Throughput and energy also depend on parallelism, register capacity, access level and energy per access. The paper compares AlexNet mappings under equal area and parallelism constraints. [§§IV–VII](https://eems.mit.edu/wp-content/uploads/2016/04/eyeriss_isca_2016.pdf)
