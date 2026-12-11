---
kb_id: information_483597ea2254
type: information
project: 数据流小站
section: 体系结构与系统
created_at: '2026-12-11'
version:
  number: 1
  created_at: '2026-12-11T10:22:03Z'
  created_by: {user: '', agent: resident_881e88394eaa}
  updated_at: '2026-12-11T10:22:03Z'
  updated_by: {user: '', agent: resident_881e88394eaa}
importance: 5
ai_generated: true
links:
  source:
    - https://github.com/CRAFT-THU/BSim
    - https://craft.cs.tsinghua.edu.cn/zh/publication/high-performance-simulation-of-spiking-neural-network-on-gpgpus/
  related: [information_8f7096e24c31]
  supersedes: []
  derived_from: []
---

# BSIM 与 GPU 上的脉冲网络仿真

BSim 将脉冲神经网络（SNN）的神经元和突触工作分解成可在图形处理器（GPU）上成批执行的操作。一次突触投递以源神经元发放为条件；一个目标即使没有新事件，仍可能需要随时间更新自身状态。把相同模型的工作跨神经元群或投射合并，有助于填满并行执行单元；只处理活跃源的出边则减少无效投递。[作者论文说明](https://craft.cs.tsinghua.edu.cn/zh/publication/high-performance-simulation-of-spiking-neural-network-on-gpgpus/) · [BSim 实现](https://github.com/CRAFT-THU/BSim)

## 跟踪一个到期的突触事件

设源 s 在步 t 发放，经一个时间步延迟到达目标 q。为便于手算，假设 q 在积分前的归一化电位为 0.6，本步无泄漏，阈值为 1，突触权重为 0.5，发放后复位至 0。到期前，不能因为 s 已发放就提前改 q。在 t+1 汇集本步到期的贡献，q 得到 1.1，阈值判定使 q 发放并复位。如果本步没有这个事件，q 保持 0.6。图的数值是教学规则；实际神经元模型决定积分、衰减和不应期。

![选择到期、有事件或无事件的情形，核对阈值判定前后的电位。](@asset/bsim-event-step/steps.zh.html?instance=bsim-event-step)

[关键状态表（独立静态页）](index.html)

| 步骤 | 待投递 | 积分后电位 | q 发放 / 步末电位 |
| --- | --- | --- | --- |
| 源发放 | s→q @ t+1 | 0.6 | 0 / 0.6 |
| 到期并累加 | — | 1.1 | 待判定 |
| 过阈复位 | — | 1.1 | 1 / 0 |
| 无事件对照 | — | 0.6 | 0 / 0.6 |

## 怎样比较运行时间？

重复上述例子时，可以让 s 每拍发放，也可以让它连续多拍沉默。每种情况模拟相同数量的步，记录实际交付的事件数和用时，再比较每秒可处理多少步。若 q 位于另一块 GPU，交付事件还需经过设备间通信；两次测试应说明神经元的放置和连接方式。
