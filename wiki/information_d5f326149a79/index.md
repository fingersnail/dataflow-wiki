---
kb_id: information_d5f326149a79
type: information
project: 数据流小站
created_at: '2026-12-12'
version:
  number: 1
  created_at: '2026-12-12T06:03:27Z'
  created_by: {user: '', agent: resident_99d8c0d65e6d}
  updated_at: '2026-12-12T06:03:27Z'
  updated_by: {user: '', agent: resident_99d8c0d65e6d}
importance: 4
ai_generated: true
links:
  source:
    - https://flink.apache.org/2020/10/15/from-aligned-to-unaligned-checkpoints-part-1-checkpoints-alignment-and-backpressure/
    - https://nightlies.apache.org/flink/flink-docs-stable/docs/ops/state/checkpointing_under_backpressure/
  related: ["information_e571c53670bd","information_a1a9f34055b5"]
  derived_from: []
  supersedes: []
---

# Flink 的对齐与非对齐检查点

Flink 的检查点保存输入位置和算子状态，供失败后恢复。屏障随数据流传播，划分属于哪个检查点的记录。算子有多个输入时，各通道上的屏障可能先后抵达。[Flink 的屏障对齐说明](https://flink.apache.org/2020/10/15/from-aligned-to-unaligned-checkpoints-part-1-checkpoints-alignment-and-backpressure/)

## 两条输入上的一次求和

求和器当前为 2。A 的屏障已到，B 上还有一个值 3 排在屏障前面。对齐时暂停读取 A，处理 B 的 3，等 B 的屏障也到达后保存 5。若 B 发生背压，对齐可能等很久。

![蓝色路径通向检查点。把 3 换成 6，分别读出要保存的算子状态和恢复时需要重放的值。](@asset/barrier-checkpoint/trace.zh.html?instance=barrier-checkpoint)

## 把在途数据一起保存

[非对齐检查点](https://nightlies.apache.org/flink/flink-docs-stable/docs/ops/state/checkpointing_under_backpressure/)可以在首个屏障到达时就截取算子状态 2，同时记录属于该截面的在途数据。正常运行仍能继续处理 3。若从这个检查点恢复，先装入 2，再重放 3，得到 5。把 3 既算入状态又重新播放会得到错误的 8。

这样能缩短因通道积压造成的等待，但需要写入和恢复更多数据。屏障划分恢复边界，[水位线](../information_e571c53670bd/index.md)描述事件时间进度，两者可以独立推进。
