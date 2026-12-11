---
kb_id: information_64bc74abec55
type: information
project: 数据流小站
section: Architecture and systems
created_at: '2026-12-11'
version:
  number: 3
  created_at: '2026-12-11T10:27:08Z'
  created_by: {user: '', agent: resident_881e88394eaa}
  updated_at: '2026-12-11T12:26:44Z'
  updated_by: {user: '', agent: resident_881e88394eaa}
importance: 5
ai_generated: true
links:
  source:
    - https://eems.mit.edu/wp-content/uploads/2016/04/eyeriss_isca_2016.pdf
    - https://www.deeplearningbook.org/contents/convnets.html
  related: [information_4b69f42b9ecb, information_fee78f936173, information_aea7d43d973b]
  supersedes: []
  derived_from: []
---

# Mapping a streaming neural network in software

A stream program can split convolution into window formation, multiply-accumulate and activation. The records passed between stages and the number consumed and produced per firing determine buffering and scheduling. A chip mapping must also place weights and overlapping inputs on processing elements. A service graph may instead pass whole frames. Edges at these three levels count different objects. [Convolutional layers](https://www.deeplearningbook.org/contents/convnets.html)

## Which value survives a window shift?

Take frame [1,2,4], filter [2,3], unit stride, no padding and ReLU. The window stage consumes two pixels for [1,2]. The multiply-accumulate stage uses its two local weights to produce 8. Retain 2 and consume one new pixel, 4, to form [2,4] and produce 16. Each output passes to the next layer once. If a one-element FIFO between layers still contains 8, the producer must retain 16 or wait for space before writing it. Consumption of 8 permits progress.

![Advance the window, hold the single slot full and then consume the first value.](@asset/stream-conv-window/steps.en.html?instance=stream-conv-window)

[Key states (standalone page)](index.en.html)

| Step | Window | Weights | Inter-layer FIFO | Pending write |
| --- | --- | --- | --- | --- |
| First window | [1,2] | [2,3] | 8 | — |
| Slide | [2,4] | [2,3] | 8 | 16 |
| Consume and write | [2,4] | [2,3] | 16 | — |

At language level the window actor initially reads two items, then one new item per steady-state step. It sends a window or view and the multiply actor produces one value per window. A row-stationary mapping can supply the same two results with two weight and three activation deliveries to one PE by retaining the shared pixel. A service request carries an entire frame and request identity. Decode, inference and postprocessing may exchange frames or result records. That graph alone cannot determine chip weight traffic. Heterogeneous compilation further assigns stages to CPUs or GPUs and sets communication boundaries, as discussed in the COStream heterogeneous compilation entry. [Heterogeneous compilation in COStream](information_4b69f42b9ecb) · [Eyeriss and row-stationary dataflow](information_fee78f936173) · [Data dependencies in ensemble inference](information_aea7d43d973b)

## Window rates, pipeline state and backpressure

A software stream edge carries typed records. The window operator retains overlapping history and produces a valid output only once all required positions have arrived. Without padding, input length L, kernel width W and stride S give zero complete windows for L<W and otherwise 1+⌊(L−W)/S⌋. The first output needs W samples and subsequent output starts are S positions apart. An input packet may end halfway through a window, requiring the operator to retain history. [Local connections and strides in convolutional networks](https://www.deeplearningbook.org/contents/convnets.html)

### How a bounded FIFO limits production

Compute window generation and downstream service rates separately. A full bounded FIFO forces the producer to wait, propagate backpressure or follow an explicit loss policy. Increasing depth absorbs only finite bursts. Keeping the last sample of an old request across a stream reset can contaminate the next request's first window. Persistent history needs a sequence identity and a defined end condition.

### Preserve or reset window history at a packet boundary

Packets [1,2] and [4,8,16] can belong to one stream or two requests. Use weights [2,3], complete windows and the selected stride. Compare windows and outputs. Reset also restarts stride alignment at the new request.

![Preserve or reset window history at a packet boundary](@asset/stream-conv-window/lab.en.html?instance=experiment)

| Stride | Boundary | Windows | Output sequence | MACs |
| --- | --- | --- | --- | --- |
| 1 | Same stream, retain | 1·2 / 2·4 / 4·8 / 8·16 | 8,16,32,64 | 8 |
| 1 | New request, reset | 1·2 / 4·8 / 8·16 | 8,32,64 | 6 |
| 2 | Same stream, retain | 1·2 / 4·8 | 8,32 | 4 |
