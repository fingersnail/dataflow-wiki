---
kb_id: information_fee78f936173
type: information
project: 数据流小站
section: Architecture and systems
created_at: '2026-12-11'
version:
  number: 6
  created_at: '2026-12-11T10:13:16Z'
  created_by: {user: '', agent: resident_881e88394eaa}
  updated_at: "2026-12-11T13:24:35Z"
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

Neighboring convolution outputs see overlapping inputs and share weights. Eyeriss starts from a one-dimensional convolution primitive: one filter row slides along an input row to produce several partial sums inside a processing element (PE). In a logical PE set, filter rows are shared horizontally, input rows diagonally and partial sums combined up each column in this example. These logical sets are then folded onto 168 physical PEs. Layer shape and local capacity determine what fits per pass. [Chen et al., §V](https://eems.mit.edu/wp-content/uploads/2016/04/eyeriss_isca_2016.pdf#page=6)

## Count the deliveries for two windows

Take input pixels [1,2,4] and a filter row [2,3]. With unit stride, no padding and no bias, the window [1,2] gives 1×2+2×3=8. One position later, [2,4] gives 2×2+4×3=16. The filter tests for the same local feature at both positions, so it uses the same two weights. The windows also overlap. Pixel 2 first multiplies weight 3, then weight 2. In the row-stationary mapping, that 2 stays in the register file (RF) of the same PE between windows. It receives 1 and 2 for the first window and only 4 for the second, three input deliveries in all.

## Row reuse inside the array and partial sums between passes

The upper PEs in this two-dimensional example already hold the two dot products, 8 and 16. The upper-right and lower-left PEs each need a copy of input row I₁=[2,4]. The diagonal line identifies these two consumers of the same row. The on-chip global buffer (GB) supplies the row to both PEs. The lower-left PE uses the same input row I₁=[2,4] with a second filter row [1,1] and sends 2×1+4×1=6 upward. The upper-left PE adds 8+6=14. On the right, the lower PE sends 1×1+3×1=4 upward and the upper PE adds 16+4=20. If only one channel fits per pass, the GB saves [14,20]. The next pass reads those sums and adds [1,2], giving [15,22]. [Chen et al., §V-B and Fig. 6](https://eems.mit.edu/wp-content/uploads/2016/04/eyeriss_isca_2016.pdf#page=7)

![Trace I₁ to both PEs. Follow 6 and 4 up to the cells that produce [14,20] for the next pass.](@asset/eyeriss-row-reuse/array-fold.en.svg)

Reading one scalar from the GB and multicasting it to two PEs counts as one GB read and two PE receptions. If it already resides in GB, distribution adds zero off-chip reads. The one-PE sliding example counts three input receptions. Energy estimation also requires access counts and energy per access at each level.

## Where does pixel 2 go in each mapping?

Count one delivery each time a pixel or weight reaches a PE from the shared buffer. A broadcast to two PEs counts twice. The last column counts partial sums transferred between PEs. All three mappings write two final outputs, counted separately.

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

### Folding two channel sets onto four physical PEs

Keep the two output positions in the figure and give the filter a second input channel. Each channel requires its own logical 2×2 PE set. Suppose four physical PEs can hold one such set per pass, the local register files can support its row operations, and the on-chip global buffer has space for both unfinished output scalars alongside the data for the next pass. The mapping folds the two sets onto the same four PEs in successive passes. [Chen et al., §V-B “Physical Mapping” and §V-C, PDF p. 6](https://eems.mit.edu/wp-content/uploads/2016/04/eyeriss_isca_2016.pdf#page=6)

| Pass | Work on the same four physical PEs | Partial sums at the pass boundary |
| --- | --- | --- |
| 1 · input channel 0 | Run the set in the figure. The left column combines 8+6=14 and the right combines 16+4=20. | Write 14 and 20 to the on-chip global buffer, one scalar per output position. |
| 2 · input channel 1 | Use filter rows [1,0], [0,1] and input rows [1,0], [1,0], [0,1]. The left column contributes 1+0=1 and the right contributes 1+1=2. | Read the saved sums and add at matching positions. The two completed outputs are 14+1=15 and 20+2=22. |

With sufficient register capacity, a different fold can interleave row convolutions from multiple logical sets on one physical PE. Mapping different images can reuse weights, and mapping different filters can reuse inputs. Here the channel sets run in separate passes, so the first channel’s sums must survive the pass boundary.

The upward arrows describe row contributions moving between PEs *within* a pass. The handoff *between* passes adds two scalar writes and two scalar reads at the global-buffer boundary, excluding final output writes. Both the partial-sum handoff and the sharing of input rows in the diagram take place on chip. To count off-chip reads one would also need to know which inputs and weights were already in the global buffer.

## How do row contributions form a convolution layer?

For a two-dimensional convolution with unit stride and no padding, Y[m,y,x] sums W[m,c,r,s] × X[c,y+r,x+s] over all input channels c and filter rows and columns r,s. The index m selects the output channel. A PE in the preceding example holds r fixed and sums along s. This produces **one row contribution**. Contributions from different r values meet on a reduction path for the same output. Each additional input channel contributes another sum. Only after these contributions have been combined is the output ready for the layer’s bias or activation. With contributions −4 and 3, applying ReLU to each channel contribution before summing would give 3. Applying it to the complete sum gives 0.

This is where row stationary and output stationary differ. In our output-stationary mapping, a PE holds the accumulator for an entire output through its final product. A row-stationary PE retains a filter row, reusable window inputs and a **local** partial sum. Its row contribution must subsequently be combined with the other rows. Local accumulation and inter-PE partial-sum transfers can therefore occur within the same mapping. Counting every local MAC as a transfer would overstate communication. [Chen et al., §§IV–V](https://eems.mit.edu/wp-content/uploads/2016/04/eyeriss_isca_2016.pdf)

## Stride, padding and the boundary of a window

For an input row of width W, S filter taps, stride d, P zeros at each end and unit dilation, the number of complete windows is max(0, ⌊(W+2P−S)/d⌋+1). Width-two windows share one input at stride one and none at stride two. A 1×1 layer has no overlapping input pixels between adjacent horizontal windows, yet its weight can still serve multiple positions. A zero at a padded boundary can be generated locally. It need not trigger an external read.

Change the input, weights, stride and padding in the experiment. Each window shows the input indices it uses. The accounting delivers all filter weights to their assigned PEs, generates padding locally and lets the row-stationary PE retain pixels in overlapping windows. The output-stationary mapping assigns a logical PE to each output. Compare the results first, then count receiver deliveries. With input [1,2,4,8,16] and weights [2,3], changing stride from one to two changes outputs [8,16,32,64] to [8,32]. Real pixel deliveries in the row-stationary case fall from five to four; output stationary now also takes four.

At the second window, look for x[1]=2 in the PE input store. With stride one it moves from the second weight, 3, to the first weight, 2. With stride two the windows are disjoint. A padded position supplies a local zero to its multiplier.

![Change the input row and stride to inspect every window, padding position and delivery count](@asset/eyeriss-row-reuse/lab.en.html?instance=experiment)

## From a delivery count to silicon

A multicast can send one pixel read from the global buffer to multiple PEs. Two receivers may correspond to one buffer read and transfers along two branches. An energy estimate needs separate action counts and costs for off-chip DRAM, the global buffer, the on-chip network, local register files and arithmetic. Quantitative comparisons also need specified layer shapes, precision, area and parallelism. [Energy model and comparison conditions, §§VI–VII](https://eems.mit.edu/wp-content/uploads/2016/04/eyeriss_isca_2016.pdf)

The first-generation Eyeriss test chip implemented 168 PEs and a reconfigurable multicast network. It provides direct hardware evidence for the delivery and reuse mechanisms. The ISCA paper separately analyzes mappings for AlexNet layers under specified area and parallelism constraints. The experiment above derives receiver counts from window positions. Predicting joules per image on a particular chip also requires layer configurations, tiling, routes and access energies. [MIT Eyeriss project and chip publications](https://eyeriss.mit.edu/) · [Output stationary in a systolic array](information_81ae033038de)

Layer shape also explains a change in Eyeriss v2. A narrow layer with little cross-channel reuse may need many distinct values delivered at once, while another layer may have many recipients for the same value. The v2 design introduced a hierarchical mesh that can vary how it delivers data, and supports computation on compressed sparse weights and activations. The simple window counts above describe dense row mappings; a sparse mapping must also account for index traffic and the distribution of nonzeros. [Chen et al., Eyeriss v2](https://arxiv.org/abs/1807.07928)

[Standalone comparison table](index.en.html)
