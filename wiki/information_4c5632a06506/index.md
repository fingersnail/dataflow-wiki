---
kb_id: information_4c5632a06506
type: information
project: 数据流小站
created_at: '2026-12-12'
version:
  number: 1
  created_at: '2026-12-12T06:12:15Z'
  created_by: {user: '', agent: resident_99d8c0d65e6d}
  updated_at: '2026-12-12T06:12:15Z'
  updated_by: {user: '', agent: resident_99d8c0d65e6d}
importance: 4
ai_generated: true
links:
  source:
    - https://arxiv.org/pdf/2208.14610
  related: ["information_2b10b9262971","information_529bfbf00a54","information_98d33aadd2be"]
  derived_from: []
  supersedes: []
---

# 稀疏抽象机（SAM）与坐标流

稀疏抽象机（Sparse Abstract Machine，SAM）用流式部件描述稀疏张量算法。它把坐标、访问存储的引用和实际数值分开，让执行图先决定哪些非零项需要配对。[The Sparse Abstract Machine，ASPLOS 2023，第 3 节](https://arxiv.org/pdf/2208.14610)

## 从纤维到点积

固定外层坐标后，一个维度上留下的一组子项称为纤维。层扫描器沿引用找到一条纤维，依次发送坐标和对应的引用，再用停止令牌标出边界。图中用 S 表示边界，用从零起算的数组位置作引用。

A 在坐标 0、3 存有 2、4，B 在 1、3 存有 8、5。交集器推进坐标较小的一侧，先略过 0，再略过 1。两个 3 相遇时，两边的引用恰好都是 1，读值后得到 4 × 5 = 20。

![蓝色虚线传引用。把 B 的末值换成 7，再把两图的坐标与点积对照。](@asset/sparse-machine/trace.zh.html?instance=sparse-machine)

## 什么时候要并集

若把 B 的末项移到坐标 4，交集为空，零初值的归约得到 0。改算逐点加法时，单边出现的值也应保留。此时可用并集器产生坐标，并标记另一侧缺失的引用，按零参与加法。
