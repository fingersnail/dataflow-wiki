---
kb_id: information_fee78f936173
type: information
project: 数据流小站
section: Architecture and systems
created_at: '2026-12-11'
version:
  number: 4
  created_at: '2026-12-11T10:13:16Z'
  created_by: {user: '', agent: resident_881e88394eaa}
  updated_at: "2026-12-11T12:34:30Z"
  updated_by: {user: '', agent: resident_881e88394eaa}
importance: 5
ai_generated: true
links:
  source:
    - https://eems.mit.edu/wp-content/uploads/2016/04/eyeriss_isca_2016.pdf
    - https://eyeriss.mit.edu/
    - https://arxiv.org/abs/1807.07928
  related: [information_8f7096e24c31, information_81ae033038de]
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

## How do row contributions form a convolution layer?

For a two-dimensional convolution with unit stride and no padding, Y[m,y,x] sums W[m,c,r,s] × X[c,y+r,x+s] over all input channels c and filter rows and columns r,s. The index m selects the output channel. A PE in the preceding example holds r fixed and sums along s. This produces **one row contribution**. Contributions from different r values meet on a reduction path for the same output. Each additional input channel contributes another sum. Only after these contributions have been combined is the output ready for the layer’s bias or activation.

This is where row stationary and output stationary differ. In our output-stationary mapping, a PE holds the accumulator for an entire output through its final product. A row-stationary PE retains a filter row, reusable window inputs and a **local** partial sum. Its row contribution must subsequently be combined with the other rows. Local accumulation and inter-PE partial-sum transfers can therefore occur within the same mapping. Counting every local MAC as a transfer would overstate communication. [Chen et al., §§IV–V](https://eems.mit.edu/wp-content/uploads/2016/04/eyeriss_isca_2016.pdf)

## When logical PEs outnumber physical ones

A logical PE represents work on a row convolution. The mapping determines which tasks occupy distinct physical PEs simultaneously and which run on the same physical PE at different times. The paper calls the latter arrangement **folding**. Available reuse depends on batch size and channel counts. Another image can use the same filter. Another output channel can reuse the same input. Another input channel contributes to an existing output sum. [Chen et al., §V-B](https://eems.mit.edu/wp-content/uploads/2016/04/eyeriss_isca_2016.pdf)

Suppose channel 0 contributes 14 to one output and channel 1 contributes −3. The final value is 11. If the channel tasks share a PE and local storage is available between them, 14 can stay there. If intervening work needs that space, the partial sum can go to the global buffer and return when its channel group runs. The paper maps sets of logical tasks onto the array; the sets that do not fit together are executed in later passes. Across passes, the global buffer can retain unfinished sums and reusable inputs. Applying a nonlinearity to an unfinished sum can alter the result. With contributions −4 and 3, clamping −4 to zero first gives 3, whereas applying ReLU after reduction gives 0.

## Stride, padding and the boundary of a window

For an input row of width W, S filter taps, stride d, P zeros at each end and unit dilation, the number of complete windows is max(0, ⌊(W+2P−S)/d⌋+1). Width-two windows share one input at stride one and none at stride two. A 1×1 layer has no overlapping input pixels between adjacent horizontal windows, yet its weight can still serve multiple positions. A zero at a padded boundary can be generated locally. It need not trigger an external read.

Change the input, weights, stride and padding in the experiment. Each window shows the input indices it uses. The accounting delivers all filter weights to their assigned PEs, generates padding locally and lets the row-stationary PE retain pixels in overlapping windows. The output-stationary mapping assigns a logical PE to each output. Compare the results first, then count receiver deliveries. With input [1,2,4,8,16] and weights [2,3], changing stride from one to two changes outputs [8,16,32,64] to [8,32]. Real pixel deliveries in the row-stationary case fall from five to four; output stationary now also takes four.

![Change the input row and stride to inspect every window, padding position and delivery count](@asset/eyeriss-row-reuse/lab.en.html?instance=experiment)

## From a delivery count to silicon

A multicast can send one pixel read from the global buffer to multiple PEs. Two receivers may correspond to one buffer read and transfers along two branches. An energy estimate needs separate action counts and costs for off-chip DRAM, the global buffer, the on-chip network, local register files and arithmetic. Quantitative comparisons also need specified layer shapes, precision, area and parallelism. [Energy model and comparison conditions, §§VI–VII](https://eems.mit.edu/wp-content/uploads/2016/04/eyeriss_isca_2016.pdf)

The first-generation Eyeriss test chip implemented 168 PEs and a reconfigurable multicast network. It provides direct hardware evidence for the delivery and reuse mechanisms. The ISCA paper separately analyzes mappings for AlexNet layers under specified area and parallelism constraints. The experiment above derives receiver counts from window positions. Predicting joules per image on a particular chip also requires layer configurations, tiling, routes and access energies. [MIT Eyeriss project and chip publications](https://eyeriss.mit.edu/) · [Output stationary in a systolic array](information_81ae033038de)

Layer shape also explains a change in Eyeriss v2. A narrow layer with little cross-channel reuse may need many distinct values delivered at once, while another layer may have many recipients for the same value. The v2 design introduced a hierarchical mesh that can vary how it delivers data, and supports computation on compressed sparse weights and activations. The simple window counts above describe dense row mappings; a sparse mapping must also account for index traffic and the distribution of nonzeros. [Chen et al., Eyeriss v2](https://arxiv.org/abs/1807.07928)

[Standalone comparison table](index.en.html)
