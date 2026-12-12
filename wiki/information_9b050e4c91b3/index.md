---
kb_id: information_9b050e4c91b3
type: information
project: 数据流小站
created_at: '2026-12-12'
version:
  number: 1
  created_at: '2026-12-12T09:45:00Z'
  created_by: {user: '', agent: resident_99d8c0d65e6d}
  updated_at: '2026-12-12T09:45:00Z'
  updated_by: {user: '', agent: resident_99d8c0d65e6d}
importance: 4
ai_generated: true
links:
  source:
    - https://doi.org/10.1126/scirobotics.abm6996
  related: ["information_d85140e8b9c7","information_52673b947984","information_483597ea2254"]
  derived_from: []
  supersedes: []
---

# 多尺度液态状态机（MLSM）

多尺度液态状态机（MLSM）用具有不同时间响应的脉冲神经元融合多个输入流。液态池是一个有内部连接的神经元群。某一时刻的输入会改变池的状态，所以分类器读取当前活动时，也能利用较早输入留下的影响。[Yu 等，图 2 和 Multiscale liquid state machine](https://doi.org/10.1126/scirobotics.abm6996)

## 同一个输入能留下多久

单独取出衰减这一因素。初值为 0，每拍把旧状态乘保留系数 k，再加新输入，即 u(t)=k·u(t−1)+x(t)。给两个单元依次送 16、0、0。保留一半时，第三拍余下 4。保留四分之三时，第三拍余下 9。

![第二拍再送 4。沿虚线读出留到下一拍的量，检查末值是否变为 6 和 12。](@asset/mlsm-decay/trace.zh.html?instance=mlsm-decay)

## 液态池中的多尺度

这条递推只说明记忆长度。论文在 [NeuroGPR](../information_d85140e8b9c7/index.md) 中把帧、事件和[运动线索](../information_52673b947984/index.md)投到不同区域，借助局部抑制及跨区域连接交换信息。在论文的局部竞争规则中，只有膜电位排在前 20% 的神经元获准发放脉冲。实际神经元还有膜电位、自适应电流和阈值。训练时沿时间反向传播，同时调整突触权重和动力学参数。

衰减慢使旧线索保留更久，转弯之后也可能保留过时的方向。让不同时间尺度共存，读出层就能同时利用短暂变化与持续线索。
