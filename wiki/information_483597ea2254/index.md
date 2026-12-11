---
kb_id: information_483597ea2254
type: information
project: 数据流小站
section: 体系结构与系统
created_at: '2026-12-11'
version:
  number: 3
  created_at: '2026-12-11T10:22:03Z'
  created_by: {user: '', agent: resident_881e88394eaa}
  updated_at: '2026-12-11T12:25:07Z'
  updated_by: {user: '', agent: resident_881e88394eaa}
importance: 5
ai_generated: true
links:
  source:
    - https://github.com/CRAFT-THU/BSim
    - https://github.com/CRAFT-THU/BSim/blob/44e8875092a4c78437aa15d98c1bf44958249b21/bsim/code_gen/static.compute.cu
    - https://github.com/CRAFT-THU/BSim/blob/44e8875092a4c78437aa15d98c1bf44958249b21/bsim/code_gen/lif_curr_exp.compute.cu
    - https://craft.cs.tsinghua.edu.cn/zh/publication/high-performance-simulation-of-spiking-neural-network-on-gpgpus/
  related: [information_8f7096e24c31]
  supersedes: []
  derived_from: []
---

# BSIM 与 GPU 上的脉冲网络仿真

BSim 将脉冲神经网络（SNN）的神经元和突触工作分解成可在图形处理器（GPU）上成批执行的操作。一次突触投递以源神经元发放为条件；一个目标即使没有新事件，仍可能需要随时间更新自身状态。一个神经元群到另一个群的一组突触连接称为投射。把相同模型的工作跨神经元群或投射合并，有助于填满并行执行单元；只处理活跃源的出边则减少无效投递。[作者论文说明](https://craft.cs.tsinghua.edu.cn/zh/publication/high-performance-simulation-of-spiking-neural-network-on-gpgpus/) · [BSim 实现](https://github.com/CRAFT-THU/BSim)

## 跟踪一个到期的突触事件

设源 s 在步 t 发放，经一个时间步延迟到达目标 q。为便于手算，假设 q 在积分前的归一化电位为 0.6，本步无泄漏，阈值为 1，突触权重为 0.5，发放后复位至 0。到期前，不能因为 s 已发放就提前改 q。在 t+1 汇集本步到期的贡献，q 得到 1.1，阈值判定使 q 发放并复位。如果本步没有这个事件，q 保持 0.6。图的数值是教学规则；实际神经元模型决定积分、衰减和不应期。

在这个教学网络中，群 A 含 s、p，群 B 含 r、q。A→B 投射有一条边 s→q，B→A 投射有一条边 r→p，两条边都延迟一步。四个神经元使用同一模型，本例设无不应期，故 t+1 四者都更新状态。若 t 只有 s 发放，延迟为 1 的发放表只列 s，突触工作只沿 s→q 交付一项权重 0.5。若 t 无源发放，同样四个神经元更新，交付数为零。 固定版本的静态突触内核按延迟选择发放表，再按源编号和延迟查出边，将权重累加到目标输入；神经元内核另外筛选非不应期神经元并更新状态。 [突触内核](https://github.com/CRAFT-THU/BSim/blob/44e8875092a4c78437aa15d98c1bf44958249b21/bsim/code_gen/static.compute.cu#L13-L41) · [神经元内核](https://github.com/CRAFT-THU/BSim/blob/44e8875092a4c78437aa15d98c1bf44958249b21/bsim/code_gen/lif_curr_exp.compute.cu)

![选择到期、有事件或无事件的情形，核对阈值判定前后的电位。](@asset/bsim-event-step/steps.zh.html?instance=bsim-event-step)

[关键状态表（独立静态页）](index.html)

| 步骤与路径 | 本步起点 q | 积分后电位 | q 发放 / 步末电位 |
| --- | --- | --- | --- |
| t：s 发放，延迟 1 | 0.6 | 0.6 | 0 / 0.6 |
| t+1：到期并累加 | 0.6 | 1.1 | 待判定 |
| t+1：有到期输入，判阈 | 0.6 | 1.1 | 1 / 0 |
| 重算 t+1：无到期输入 | 0.6 | 0.6 | 0 / 0.6 |

## 怎样比较运行时间？

重复上述例子时，可以让 s 每拍发放，也可以让它连续多拍沉默。每种情况模拟相同数量的步，记录实际交付的事件数和用时，再比较每秒可处理多少步。若源与目标分处两块 GPU，跨设备交付需要通信。多个事件可合成一批传递。比较计时时，记录两次运行的网络连接、设备放置与批量传递方式。

## 延迟桶、扇出与每步的 GPU 工作

离散步仿真要区分源神经元发放的步号和突触贡献到期的步号。存放发放源编号的表让突触内核按延迟取出历史发放源，再遍历对应的连接。两个源各发一次并不意味着只做两次突触更新，一个源可有多个目标，同一目标也可累加多个贡献。[BSim 静态突触内核](https://github.com/CRAFT-THU/BSim/blob/44e8875092a4c78437aa15d98c1bf44958249b21/bsim/code_gen/static.compute.cu)

### 测量事件负载与状态更新

报告每步发放数仍不足以解释时间。把源按出度分组，记录到期贡献数、每步参与更新的神经元数、跨设备字节和同步次数。若活跃源集中在高出度组，相同发放率也可能有更大交付负载；多条边写同一目标还会竞争累加位置。比较不同布置时固定步长、步数、模型、连通关系与输入脉冲，分别记录设备计算时间和含通信的墙钟时间。

### 从脉冲历史推导到期输入

六个神经元每步都更新。s 在步 0 向 q、u、v 各发权重 0.5，延迟一步；r 在步 0 向 q 发 0.3，延迟两步。选发放源和观察步号；q 从 0.6 开始，无漏电，阈值 1，发放后复位到 0。

![从脉冲历史推导到期输入](@asset/bsim-event-step/lab.zh.html?instance=experiment)

| 发放源 | 观察步 | 神经元更新数 | 到期贡献数 | q 步末电位 | q 本步发放 |
| --- | --- | --- | --- | --- | --- |
| s+r | 1 | 6 | 3 | 0 | 1 |
| s+r | 2 | 6 | 1 | 0.3 | 0 |
| r | 2 | 6 | 1 | 0.9 | 0 |
| ∅ | 1 | 6 | 0 | 0.6 | 0 |
