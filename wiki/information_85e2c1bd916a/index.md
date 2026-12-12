---
kb_id: information_85e2c1bd916a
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
  related: ["information_e76e8bc0d581","information_ebf5ce83035d","information_d1a3bc3b3909","paper_651e6532d91d"]
  derived_from: []
  supersedes: []
---

# STeP 的 Partition 与选择流

Partition 按选择流把输入分成一段一段的数据，送往指定的输出。选择器可以同时选多路。同一段的路由决定会一直保持到指定层级的停止令牌。[STeP 第 3.2.3 节](https://weiya711.github.io/publications/asplos2026step.pdf)

## 分派粒度

令分派秩为 1，输入向量为 2、5、S₁。选择向量 (1,0) 把两个数都交给 A。(1,1) 则让 A、B 各得到整个向量。第二个数不会消耗下一枚选择器。

![改动末值，检查被选择的每条输出是否都收到同一段。](@asset/partition-stream/trace.zh.html?instance=partition-stream)

## 流量与工作量

若 A 计算和、B 计算最大值，两路被选时得到 7 和 5。只选 A 时没有 B 的结果，不能自动补一个 0。当多路选择用在[专家层](../information_d1a3bc3b3909/index.md)上，专家数、选中数和实际传送的块数要分别计算。

[流重组](../information_ebf5ce83035d/index.md)可以再按选择信息收集对应结果。只有分支编号并不能替代加权合并所需的系数。
