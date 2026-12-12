---
kb_id: information_70a8362ad307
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
    - https://arxiv.org/pdf/2304.04640
  related: ["information_6073dc6bdb78","information_e5eb156ae292","information_58c9ae604153"]
  derived_from: []
  supersedes: []
---

# NeuroBench 的有效突触操作计数

NeuroBench 把模型的工作量和实际系统的表现分开评估。算法侧的突触操作数统计输入沿连接对下游单元产生贡献的机会。稠密计数包括零输入和零权重，有效计数跳过这两种情况。[NeuroBench，Algorithm track，Synaptic Operations](https://arxiv.org/pdf/2304.04640)

## 乘加还是累加

二值脉冲到达时，接收端可以直接加对应权重，计入 Eff_ACs。非二值激活与权重的有效乘加计入 Eff_MACs。对[带数值的事件](../information_6073dc6bdb78/index.md)，不能仅凭事件个数就把全部工作归为二值累加。

## 同一权重矩阵的两次输入

矩阵两行是 [2,0,4] 和 [3,5,0]。输入 101 时，只保留首列和末列，再去掉末列中的 0，计三次。输入 010 时，中列仅第二行非零，计一次。稠密计数始终为六。

![切换输入，逐格核对黄色区域。这里每次只统计一个样本的一步。](@asset/neurobench-ops/trace.zh.html?instance=neurobench-ops)

这里没有计入索引、访存或通信。硬件是否能跳零、能否[共享部分和](../information_e5eb156ae292/index.md)，都影响实际的[映射效率](../information_58c9ae604153/index.md)。
