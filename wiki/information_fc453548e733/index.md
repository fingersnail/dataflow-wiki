---
kb_id: information_fc453548e733
type: information
project: 数据流小站
section: 体系结构与系统
created_at: '2026-12-11'
version:
  number: 1
  created_at: '2026-12-11T10:23:32Z'
  created_by: {user: '', agent: resident_881e88394eaa}
  updated_at: '2026-12-11T10:23:32Z'
  updated_by: {user: '', agent: resident_881e88394eaa}
importance: 5
ai_generated: true
links:
  source:
    - https://www.nature.com/articles/s41586-019-1424-8
    - https://aiichironakano.github.io/cs653/Pei-ArtificialGeneralIntelligenceChip-Nature19.pdf#page=19
  related: [information_8f7096e24c31]
  supersedes: []
  derived_from: []
---

# 天机芯（Tianjic）

天机芯用可配置的功能核（FCore）在同一处理器上运行常规人工神经网络（ANN）、脉冲神经网络（SNN）和两者之间的接口。将一个核配置为 ANN 层时，输入向量经加权累加和激活函数产生数值输出。配置为脉冲神经元时，事件贡献进入带时间状态的更新，阈值判断决定是否发放。因而同一条核间连线所载的量，要结合两端的模式理解。[Pei 等，图 1–3](https://www.nature.com/articles/s41586-019-1424-8)

一个核先由轴突单元接收来自路由器的输入。树突单元利用存储的突触权重进行加权汇总，胞体单元处理非线性或发放逻辑，路由器将输出发往下游。混合模式让一组功能核能把一种网络产生的结果变成另一种网络可以使用的表示。具体映射须同时给出数值编码、时间语义和目的核。Gao 与 Dennis《Dataflow Model of Computation》§6.3.5–6.3.7（347–351 页）介绍了这条核内通路。

![选择视觉、语音或决策通路，比较消息的内容。](@asset/tianjic-hybrid/steps.zh.html?instance=tianjic-hybrid)

[关键状态表（独立静态页）](index.html)

| 步骤 | 输入 | 计算 | 输出 |
| --- | --- | --- | --- |
| 视觉 | 70×70 | ANN · CNN | 置信度、坐标 |
| 语音 | 510 个特征 | SNN | 命令类别 |
| 决策 | CNN + SNN + FCore | NSM | 使能、动作 |
| 平衡 | 角度、速度等 | ANN · MLP | φ₃ |

## 自行车案例中的四条接口

视觉支路的卷积网络（CNN）接收 70×70 灰度图，输出目标置信度与坐标；连续吸引子神经网络（CANN）用初始坐标裁出的图跟踪人。语音支路的 SNN 接收转换后的 510 个语音特征，输出七类命令的分类（其中一类为噪声）。神经状态机（NSM）汇集 CNN、SNN 和混合模式核信号，控制各模块使能与动作；平衡控制的多层感知器（MLP）根据目标和调整角、角速度、速度等产生发往电机控制器的目标转角。原论文扩展数据表 3 逐项给出这些模型的输入输出。芯片承担网络推理，传感器采集和电机执行仍在各自设备上。[扩展数据表 3](https://aiichironakano.github.io/cs653/Pei-ArtificialGeneralIntelligenceChip-Nature19.pdf#page=19)
