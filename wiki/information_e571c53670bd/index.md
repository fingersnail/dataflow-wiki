---
kb_id: information_e571c53670bd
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
    - https://www.vldb.org/pvldb/vol14/p3135-begoli.pdf
  related: ["information_d5f326149a79","information_a1a9f34055b5","information_04d15eaa3f90"]
  derived_from: []
  supersedes: []
---

# 事件时间与水位线

事件时间记录事件发生的时刻。水位线是流中随处理进度前移的时间标记，让算子判断某段事件时间的数据是否已经到齐。它的可靠程度取决于源能作出的承诺。[Akidau、Begoli 等，水位线语义与比较](https://www.vldb.org/pvldb/vol14/p3135-begoli.pdf)

## 合流点的进度

约定水位线 W 表示预计不会再来时间戳小于 W 的记录。窗口 [0,10) 在 W 达到 10 时触发。活跃分区 A 已到 12，B 只到 7，合流点取较小的 7，因为 B 仍可能送来时间戳为 8 的记录。

![改变 B 的下一次报告，比较持续等待和暂时排除空闲分区两种策略。](@asset/stream-watermark/trace.zh.html?instance=stream-watermark)

## 空闲分区与迟到

把 B 视为空闲时，A 可以独自把水位线推进到 12。B 恢复后报 8，已发出的水位线不能回退。若此后 B 送来时间戳为 9 的数据，它就迟到了。

若源严格保证边界，就能据此结束更早的窗口。根据观测延迟估计的水位线可能失准。系统可在保留期内修正结果、把迟到项送入旁路，或丢弃它们。窗口触发与清除状态因此可以发生在不同时间。
