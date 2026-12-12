---
kb_id: information_3e0cd6eb3a3e
type: information
project: 数据流小站
created_at: '2026-12-12'
version:
  number: 1
  created_at: '2026-12-12T05:41:18Z'
  created_by: {user: '', agent: resident_99d8c0d65e6d}
  updated_at: '2026-12-12T05:41:18Z'
  updated_by: {user: '', agent: resident_99d8c0d65e6d}
importance: 4
ai_generated: true
links:
  source:
    - https://weiya711.github.io/publications/asplos2026step.pdf
  related: ["information_e76e8bc0d581","information_ebf5ce83035d","information_2e039840a834"]
  derived_from: []
  supersedes: []
---

# 配置时间复用

配置时间复用让多个分支在不同时间使用相同的计算配置。以结构相同、权重不同的专家为例，一套矩阵计算通路可以先处理专家 B 的输入，再处理 A 的输入。[STeP 第 5.3 节](https://weiya711.github.io/publications/asplos2026step.pdf)

## 哪些内容需要随输入切换

[STeP](../information_e76e8bc0d581/index.md) 在共享区域前汇入各分支的工作，保留来源信息，并在离开共享区域时分流。来源决定使用哪份权重和结果回到哪里。只有计算通路可共用，并不能把 A 的输入乘 B 的权重。

![假定两个通路都能访问所需权重，每块耗时一格。只改变 A 的工作量。](@asset/config-multiplex/trace.zh.html?instance=config-multiplex)

## 负载不均时的空档

五块 A 和一块 B 各占一条专用通路时，最后一块在时刻 5 完成。两条通路都能接续 A 且无需额外装载时，六块在 3 个时段完成。若切换权重需要很长时间，共享的收益就会缩小。

[合并触发](../information_2e039840a834/index.md)在同一次运算里共用权重。时间复用则可以在相邻两次运算之间更换权重。
