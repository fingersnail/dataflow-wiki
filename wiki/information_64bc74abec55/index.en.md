---
kb_id: information_64bc74abec55
type: information
project: 数据流小站
section: Architecture and systems
created_at: '2026-12-11'
version:
  number: 4
  created_at: '2026-12-11T10:27:08Z'
  created_by: {user: '', agent: resident_881e88394eaa}
  updated_at: '2026-12-11T12:32:23Z'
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

In this one-dimensional teaching example, the window stage sends one two-sample window to the multiply-accumulate stage. That stage passes one scalar z to a rectified linear unit (ReLU), which computes max(0,z) and writes one activation scalar to the first-in, first-out queue (FIFO) for the next layer. The queue has one slot. When it is full, the ReLU stage holds the pending activation in its own output register until the write succeeds.

## Which value survives a window shift?

Use input [1,2,4], kernel [2,3], unit stride and no padding. Cross-correlation applies the kernel in its original order. The first window gives 1×2+2×3=8. Retain 2 and read only 4 for the second window, giving 2×2+4×3=16. Both positive results pass unchanged through ReLU. Change the middle sample to −2: the first window gives 1×2−2×3=−4, activated to 0. The second gives −2×2+4×3=8, activated to 8. If the consumer has delayed its first read, zero occupies the FIFO and the ReLU stage holds 8 outside the slot. [Deep Learning, §9.1, Eq. (9.6)](https://www.deeplearningbook.org/contents/convnets.html)

![Choose an input frame and when the next layer takes the first item. Does the second activation enter the slot immediately or stay in the ReLU output register?](@asset/stream-conv-window/steps.en.html?instance=stream-conv-window)

[Key states (standalone page)](index.en.html)

**Input [1,2,4]**

| Observation | Window → z → activation | FIFO | ReLU pending | Consumed |
| --- | --- | --- | --- | --- |
| First window written | [1,2] → 8 → 8 | 8 | — | [] |
| Early path · first item consumed | [1,2] → 8 → 8 | — | — | [8] |
| Late path · second write pending | [2,4] → 16 → 16 | 8 | 16 | [] |
| Paths join · second item in slot | [2,4] → 16 → 16 | 16 | — | [8] |
| Both items delivered in order | [2,4] → 16 → 16 | — | — | [8,16] |

**Input [1,-2,4]**

| Observation | Window → z → activation | FIFO | ReLU pending | Consumed |
| --- | --- | --- | --- | --- |
| First window written | [1,-2] → -4 → 0 | 0 | — | [] |
| Early path · first item consumed | [1,-2] → -4 → 0 | — | — | [0] |
| Late path · second write pending | [-2,4] → 8 → 8 | 0 | 8 | [] |
| Paths join · second item in slot | [-2,4] → 8 → 8 | 8 | — | [0] |
| Both items delivered in order | [-2,4] → 8 → 8 | — | — | [0,8] |

Chip placement adds another accounting boundary. In a row-stationary mapping a processing element (PE) retains a filter row and overlapping pixels locally. For the positive frame above, delivering two weights and three samples to one PE supplies four multiplications. [Chen et al., Eyeriss §V-A, Fig. 5](https://eems.mit.edu/wp-content/uploads/2016/04/eyeriss_isca_2016.pdf#page=5)

For heterogeneous placement of software stages, see [Heterogeneous compilation in COStream](information_4b69f42b9ecb). For passing a whole frame and its results by request, see [Data dependencies in ensemble inference](information_aea7d43d973b).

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
