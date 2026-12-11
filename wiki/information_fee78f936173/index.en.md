---
kb_id: information_fee78f936173
type: information
project: 数据流小站
section: Architecture and systems
created_at: '2026-12-11'
version:
  number: 3
  created_at: '2026-12-11T10:13:16Z'
  created_by: {user: '', agent: resident_881e88394eaa}
  updated_at: '2026-12-11T12:23:19Z'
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

Eyeriss assigns a row convolution to a processing element (PE). Its local register file retains a filter row while the input window slides along a row of pixels. The PE can reuse a pixel where two windows overlap and sum the products for each window locally. Chen, Emer and Sze call this mapping row stationary. [Original paper, §V-A, Fig. 5 on sliding windows in one PE](https://eems.mit.edu/wp-content/uploads/2016/04/eyeriss_isca_2016.pdf#page=6)

## Count the deliveries for two windows

Use a row of input pixels [1,2,4]. These pixels are the input activations in this example. The weights are [2,3], with unit stride, no padding and no bias. The outputs are 1×2+2×3=8 and 2×2+4×3=16. Pixel 2 meets weight 3 in the first window and weight 2 in the second. Count one delivery each time a weight or pixel reaches one PE from the shared buffer. A broadcast to two PEs counts twice. For partial sums, count transfers between PEs. Each mapping also writes two final outputs, counted separately.

![Select a mapping and count scalar deliveries for the same four multiply-accumulates.](@asset/eyeriss-row-reuse/steps.en.html?instance=eyeriss-row-reuse)

| Mapping | Weight deliveries | Input pixel deliveries | Inter-PE partial-sum transfers |
| --- | ---: | ---: | ---: |
| Row stationary | 2 | 3 | 0 |
| Weight stationary | 2 | 4 | 2 |
| Output stationary | 4 | 4 | 0 |

**Row stationary.** One PE keeps both weights. It takes pixels 1 and 2 for the first window, retains 2 and admits 4 for the second. Both outputs finish locally.

**Weight stationary.** The left PE holds weight 2 and the right holds weight 3. Pixel 2 reaches the right PE for the first window and the left PE for the second, adding two deliveries to the input column. Weight 2 enters the left PE once, adding one weight delivery. The left PE sends the first product of each window, 1×2=2 and 2×2=4, to the right PE, which adds each window’s second product. Those two transfers are the partial-sum count.

**Output stationary.** Each PE owns a window and keeps its output accumulator. Each receives two weights and two pixels and finishes its sum locally.

## Extending the row mapping to two dimensions

Extend the example to two dimensions. Take three input rows I₀=[1,2], I₁=[2,4], I₂=[1,3] and two filter rows W₀=[2,3], W₁=[1,1]. Unit stride, no padding and no bias give a column of two outputs. Each logical PE computes the dot product of one filter row and one input row. In PE(r,j), r selects the filter row, j selects the output row, and the required input row is Iᵣ₊ⱼ. [Original paper, §V-B, Fig. 6(a–c)](https://eems.mit.edu/wp-content/uploads/2016/04/eyeriss_isca_2016.pdf#page=7)

![A two-dimensional row-stationary mapping. Follow each row to find shared weights, the diagonal to find both users of input I₁, and the upward arrows to recover both outputs.](@asset/eyeriss-row-reuse/array.en.svg)

The top pair of PEs shares W₀ and the bottom pair shares W₁. The upper-right PE(0,1) and lower-left PE(1,0) both use I₁=[2,4] with different filter rows. In the left column, PE(1,0) sends 2×1+4×1=6 to PE(0,0), which adds its local 1×2+2×3=8 to produce 14. In the right column, 4 from below combines with 16 above to give 20. The horizontal and diagonal lines identify receivers that reuse a row. Upward arrows follow the movement of partial sums.

This diagram describes a logical mapping. Throughput and energy also depend on physical PE count, register capacity, access counts at each storage level and energy per access. The paper compares AlexNet mappings under equal area and parallelism constraints. [Original paper, §§VI–VII](https://eems.mit.edu/wp-content/uploads/2016/04/eyeriss_isca_2016.pdf#page=7)

## Which operands can stay local as stride changes?

The basic row-stationary primitive convolves a filter row with an input row, then combines contributions from different filter rows. A mapping specifies which outputs share weights, which windows share pixels and the storage level at which partial sums meet. Layer shape bounds these opportunities. A 1×1 filter has no overlapping pixels between adjacent spatial windows along a row, yet many outputs can reuse its weight. [Chen et al., §V](https://eems.mit.edu/wp-content/uploads/2016/04/eyeriss_isca_2016.pdf)

### From receiver counts to an energy estimate

For a width-two window at stride one, the next window reuses the preceding window's second pixel. At stride two the windows are disjoint. A PE can still retain both weights but saves no pixel deliveries. One shared-buffer read can broadcast to two PE receivers. Estimate energy by counting register-file, array-network, shared-buffer and off-chip actions separately and weighting each by its access cost.

### Slide windows and count pixel deliveries

Use pixels [1,2,4,8,16], weights [2,3] and complete windows only. Row stationary keeps overlapping pixels in one PE. Output stationary assigns each window a separate PE that receives both weights.

![Slide windows and count pixel deliveries](@asset/eyeriss-row-reuse/lab.en.html?instance=experiment)

| Stride | Mapping | Outputs | Weight deliveries | Pixel deliveries |
| --- | --- | --- | --- | --- |
| 1 | Row stationary | 8,16,32,64 | 2 | 5 |
| 1 | Output stationary | 8,16,32,64 | 8 | 8 |
| 2 | Row stationary | 8,32 | 2 | 4 |
| 2 | Output stationary | 8,32 | 4 | 4 |

[Standalone comparison table](index.en.html)
