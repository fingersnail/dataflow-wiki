---
kb_id: information_9de42622389d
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
    - https://arxiv.org/pdf/1901.09948
  related: ["information_806889e2fe6f","information_a5bacb9b24cd","information_483597ea2254","information_9b050e4c91b3"]
  derived_from: []
  supersedes: []
---

# 漏积分发放神经元（LIF）

漏积分发放神经元（LIF）用膜电位记录输入的累积效应。没有新输入时，电位向静息值衰减。输入使它达到阈值时，神经元发出脉冲并复位。下游只收到脉冲，电位留在本地参与下一步计算。[Neftci 等，Surrogate Gradient Learning，第 II 节](https://arxiv.org/pdf/1901.09948)

## 先比较，再复位

用一个离散教学模型，静息值为 0。每拍将上一拍末电位乘 k，加输入，得到比较前电位。达到 6 就发放并把电位清零。输入依次为 4、2、1，k=0.5 时第二拍只有 2+2=4。若 k=1，第二拍恰好达到 6，第三拍从零重新积累。

![第二拍改送 4。两边都发放一次，比较前电位分别为 6 和 8。观察虚线送往下一拍的值。](@asset/lif-state/trace.zh.html?instance=lif-state)

## 实现时要约定什么

若改为减去阈值，8 会留下 2。复位方式、时间步长和输入到达次序都会影响后续发放。[BSim](../information_483597ea2254/index.md) 需要按时交付事件，[时空反向传播](../information_806889e2fe6f/index.md) 则要沿状态连接回传误差。
