---
kb_id: information_806889e2fe6f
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
    - https://www.frontiersin.org/journals/neuroscience/articles/10.3389/fnins.2018.00331/full
  related: ["information_9de42622389d","information_a5bacb9b24cd"]
  derived_from: []
  supersedes: []
---

# 时空反向传播与替代梯度

时空反向传播（STBP）把脉冲网络沿时间展开。一个神经元既能通过当前脉冲影响下一层，又能通过保留的膜电位影响下一拍。计算损失对当前电位的梯度时，要把两条路径的贡献相加。[Wu 等，2018，STBP 算法](https://www.frontiersin.org/journals/neuroscience/articles/10.3389/fnins.2018.00331/full)

## 怎样跨过发放阈值

硬阈值函数在阈值两侧导数为零，阈值处不可导。训练时可保留前向的硬判决，只在反向计算中用近似斜率。矩形近似让阈值附近的一段电位有梯度，窗口外的斜率为零。

## 两路贡献怎样合并

记 g(t)=∂L/∂u(t)，即损失 L 对当前膜电位 u(t) 的梯度。神经元即使没有发放，只要电位落在替代斜率非零的窗口内，当前脉冲路径仍能回传梯度。

取一个未发放的[漏积分单元](../information_9de42622389d/index.md)，为便于手算，固定复位门并忽略门的导数。下一拍电位对当前电位的导数为 0.5，下一拍传回 6，贡献为 3。当前脉冲从下一层收到梯度 2，替代斜率取 1 时贡献为 2，总计 5。记替代斜率为 s′，本例有 g(t)=6×0.5+2×s′。完整推导还需处理复位的依赖。

![把替代斜率调成 0，时间路径仍传回 3。蓝色虚线表示反向计算。](@asset/stbp-paths/trace.zh.html?instance=stbp-paths)

[脉冲时序依赖可塑性](../information_a5bacb9b24cd/index.md)则可直接按局部脉冲的时间差改权重，两种学习规则需要保存的信息不同。
