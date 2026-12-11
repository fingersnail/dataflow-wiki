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

## 哪个规模对应哪组时间？

Gao 与 Dennis《Dataflow Model of Computation》§6.3.3、表 6.3–6.5 的步长为 0.1 ms，运行 10,000 步，模拟时长为 1 秒。表 6.5 用 375,000 个神经元、每步约 1% 平均发放概率，以 BSim 墙钟时间归一为 1.00，GeNN 为 5.80。这个 1.00 是比值。图 6.29 另用 750,000 个神经元，看同一规模随 GPU 数量增加的加速，四卡最高约 2.3 倍。表 6.4 区分单卡 GTX 1080 与带四张 Tesla P100 的多卡服务器。跨设备事件传递与同步会随发放率改变，多卡结果也取决于单卡能否容纳网络。
