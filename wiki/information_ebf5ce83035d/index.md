---
kb_id: information_ebf5ce83035d
type: information
project: 数据流小站
created_at: '2026-12-12'
version:
  number: 1
  created_at: '2026-12-12T05:43:53Z'
  created_by: {user: '', agent: resident_99d8c0d65e6d}
  updated_at: '2026-12-12T05:43:53Z'
  updated_by: {user: '', agent: resident_99d8c0d65e6d}
importance: 4
ai_generated: true
links:
  source:
    - https://weiya711.github.io/publications/asplos2026step.pdf
  related: ["information_85e2c1bd916a","information_98d33aadd2be","information_3e0cd6eb3a3e","paper_651e6532d91d"]
  derived_from: []
  supersedes: []
---

# 流重组与抢先合并

Reassemble 按选择流收集指定分支的结果。EagerMerge 则从已经到达的段中先取，并另外输出来源选择流。二者的差别决定后续算子从哪里得知一段数据属于哪个分支。[STeP 图 4](https://weiya711.github.io/publications/asplos2026step.pdf)

## 等谁先到

A 返回 3、4、S₁，B 返回 7、8、S₁。选择流先指定 A，再指定 B。若 B 先到，Reassemble 会等 A，直到收完 3、4、S₁ 才换到 B。每次只选一路，收完这一路就结束一组，输出边界升为 S₂。

![切换先到分支，沿蓝色虚线找出选择流的方向。B 先到时，EagerMerge 先发 7、8、S₁，独立的来源流先发 B。](@asset/merge-stream/trace.zh.html?instance=merge-stream)

## 多路同时入选

如果同一枚选择器指定 A 和 B，Reassemble 在选中者里也可以先取可用的一路。但一旦开始收取 A 的一段，就要收到相应[停止令牌](../information_98d33aadd2be/index.md)才切换。假如 A 给出 3、4，不能把 B 的 7 插在 3 和 4 之间。

收齐一组后，Reassemble 提升停止令牌层级来表达新维度。若把 EagerMerge 和 [Partition](../information_85e2c1bd916a/index.md) 用于[配置时间复用](../information_3e0cd6eb3a3e/index.md)，保留来源流才能把结果送回原分支。
