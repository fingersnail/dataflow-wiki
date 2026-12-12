---
kb_id: information_f061784cc361
type: information
project: 数据流小站
section: Architecture and systems
created_at: '2026-12-12'
version:
  number: 1
  created_at: '2026-12-12T10:10:00Z'
  created_by: {user: '', agent: resident_99d8c0d65e6d}
  updated_at: '2026-12-12T10:10:00Z'
  updated_by: {user: '', agent: resident_99d8c0d65e6d}
importance: 4
ai_generated: true
links:
  source:
    - https://arxiv.org/pdf/2411.09159
  related: ["information_8c760cb2f165","information_17edd8de12f5","information_a58b42e69154","information_6b51e08230af"]
  derived_from: []
  supersedes: []
---

# Weight replication and pipeline balance in PIMCOMP

PIMCOMP compiles neural networks for processing-in-memory accelerators. Once programmed into a [crossbar](../information_8c760cb2f165/index.en.md), convolution weights can process successive input windows. A second copy lets two array groups divide the windows between them. [PIMCOMP, Section II and weight replication strategy](https://arxiv.org/pdf/2411.09159)

## Same weights, different inputs

Suppose an array group (AG) processes one window per round with weights W=[2,3]. One group takes four rounds for four windows. Two groups take two rounds. Each group computes a whole window and produces a distinct output position. Their outputs need no summation.

![Blue inputs enter an array and orange results leave it. Amber cells record each group's outputs over time. With three windows, the second group sits idle in the last round.](@asset/pimcomp-copy/trace.en.html?instance=pimcomp-copy)

The windows are [1,2], [3,1], [2,2] and [1,1]. In round one the two groups produce 1×2+2×3=8 and 3×2+1×3=9. Round two gives 10 and 5. One group produces the same outputs at one per round.

## Choosing a layer to replicate

If a later stage accepts one result per round, a producer of two eventually waits for buffer space. With enough buffering the two groups finish four windows in two rounds, but a receiver taking one result per round still needs four receive rounds. Replicas also consume arrays needed by other layers. PIMCOMP considers replication alongside core mapping and evaluates [supply limits between stages](../information_a58b42e69154/index.en.md). See [SongC](../information_6b51e08230af/index.en.md) for inter-core scheduling and [PUMA](../information_17edd8de12f5/index.en.md) for local issue.
