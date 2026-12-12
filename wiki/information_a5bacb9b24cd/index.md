---
kb_id: information_a5bacb9b24cd
type: information
project: 数据流小站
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
    - https://lcnwww.epfl.ch/gerstner/PUBLICATIONS/STDP-Scholarpedia2010.pdf
  related: ["information_9de42622389d","information_806889e2fe6f","information_2b451ba292da"]
  derived_from: []
  supersedes: []
---

# 脉冲时序依赖可塑性（STDP）

脉冲时序依赖可塑性（STDP）是一类根据突触两端的发放时刻调整连接强度的规则。在经典的成对兴奋性突触例子里，突触前脉冲略早于突触后脉冲时连接增强，次序颠倒时连接减弱。时间窗的形状和符号随突触与实验条件变化。[Sjöström 与 Gerstner，STDP](https://lcnwww.epfl.ch/gerstner/PUBLICATIONS/STDP-Scholarpedia2010.pdf)

## 把间隔保存为迹

迹是一项随时间衰减的局部状态。设一次发放把本侧的迹置为 4，每过一拍减半。另一侧发放时读出这个迹。若读到的是突触前迹就加到权重上，若是突触后迹就减去。这个例子只有一对脉冲，初始权重为 5。

![切换到两拍间隔，两种次序的最终权重从 7 和 3 变成 6 和 4。彩色竖线表示已发生的脉冲。](@asset/stdp-order/trace.zh.html?instance=stdp-order)

## 多次发放时的差别

多枚脉冲相邻时，覆盖旧迹与在旧迹上累加会选出不同的配对关系。实现规则时还要约定权重范围和更新时刻。[Loihi](../information_2b451ba292da/index.md) 提供可编程的学习机制。[STBP](../information_806889e2fe6f/index.md) 则需要从损失函数回传梯度。
