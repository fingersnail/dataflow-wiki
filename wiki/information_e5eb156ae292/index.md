---
kb_id: information_e5eb156ae292
type: information
project: 数据流小站
section: 体系结构与系统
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
    - https://arxiv.org/pdf/2606.20414
  related: ["information_4ffd73102ac4","information_70a8362ad307"]
  derived_from: []
  supersedes: []
---

# ExSpike 的相邻位置事件压缩

ExSpike 的相邻位置事件压缩（APEC）利用空间相邻位置共有的脉冲。若多个位置对同一组权重做累加，可以先找出共同激活的通道，把公共部分和算一次，再对各位置补入其余贡献。[ExSpike 预印本，2026，图 5](https://arxiv.org/pdf/2606.20414)

## 三个通道，两个位置

从左到右的通道权重为 2、3、5。A 的激活掩码为 110，B 为 101。逐位与得到 100。缓存第一通道的贡献 2，A 只需再加 3，B 再加 5。两处结果仍为 5 和 7，展开的权重项从四个减为三个。

![把 B 改为 001，检查公共掩码和两路结果。图中某位取 1 表示该通道发放。](@asset/exspike-apec/trace.zh.html?instance=exspike-apec)

## 什么时候不值得合并

B 改成 001 后，两处没有共同事件，仍需处理三项。求交、缓存与分发本身还有开销。即使两个位置都很稀疏，单看[有效操作数](../information_70a8362ad307/index.md)也推不出复用收益。还要看事件是否重合、是否使用相同权重。
