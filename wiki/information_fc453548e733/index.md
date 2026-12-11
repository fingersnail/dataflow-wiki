---
kb_id: information_fc453548e733
type: information
project: 数据流小站
section: 体系结构与系统
created_at: '2026-12-11'
version:
  number: 2
  created_at: '2026-12-11T10:23:32Z'
  created_by: {user: '', agent: resident_881e88394eaa}
  updated_at: '2026-12-11T11:56:12Z'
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

以 ANN 输入、SNN 输出的混合模式核为例。初始化时分别设置轴突和胞体的模式，这个应用运行期间沿用这组配置。轴突按 ANN 模式把输入包解析为数值激活，共享树突用突触权重乘加。SNN 模式的胞体用加权结果更新膜电位；满足发放条件时，它产生脉冲事件。路由器把事件包送到目的核，由目的核的轴突按 SNN 模式接收。 [Pei 等，Methods 的 “Unified routing infrastructure” 与 “Hybrid configuration”](https://aiichironakano.github.io/cs653/Pei-ArtificialGeneralIntelligenceChip-Nature19.pdf#page=7) · [扩展数据图 1](https://aiichironakano.github.io/cs653/Pei-ArtificialGeneralIntelligenceChip-Nature19.pdf#page=10)

> 数值输入 → ANN 轴突解包 → 共享树突加权 → SNN 胞体判阈发放 → 路由器 → 目的核轴突

## 自行车各通路传什么消息？

卷积神经网络（CNN）负责检测，连续吸引子神经网络（CANN）负责跟踪。语音脉冲神经网络（SNN）分类，神经状态机（NSM）选择使能与动作。多层感知器（MLP）用于平衡控制，φ₃ 表示发往电机控制器的目标转角。

![选择一条消息通路，沿箭头找到接收方。谁得到模块使能信号，谁得到最终目标转角？](@asset/tianjic-hybrid/steps.zh.html?instance=tianjic-hybrid)

[消息通路表（独立静态页）](index.html)

| 通路 | 发送方 | 消息 | 接收方 |
| --- | --- | --- | --- |
| 视觉与跟踪 | 相机 | 70×70 灰度图 | 卷积神经网络（CNN） |
| 视觉与跟踪 | 视觉 CNN | 人体初始坐标 | 跟踪图像裁剪 |
| 视觉与跟踪 | 图像裁剪 | 人体局部图像 | 连续吸引子神经网络（CANN） |
| 视觉与跟踪 | CANN | 跟踪坐标 | 跟踪角计算 |
| 语音分类 | 麦克风特征提取 | 510 个语音特征 | 脉冲神经网络（SNN） |
| 语音分类 | 语音 SNN | 分类产生的语音识别信号 is_voice | 神经状态机（NSM） |
| 语音分类 | 语音 SNN | 识别到的命令 | 语音命令执行模块 |
| 决策与控制 | 视觉 CNN、语音 SNN、混合模式核 | 检测、语音识别、就绪反馈 | 神经状态机（NSM） |
| 决策与控制 | NSM | 检测使能 C_en | 卷积神经网络（CNN） |
| 决策与控制 | NSM | 跟踪使能 A_en | 连续吸引子神经网络（CANN） |
| 决策与控制 | NSM | 动作信号（如避障） | 混合模式功能核 |
| 平衡与电机 | 方向控制与传感输入 | 角度、角速度、车速等 | 多层感知器（MLP） |
| 平衡与电机 | MLP | 目标转角 φ₃ | 电机控制器 |

视觉 CNN 从 70×70 灰度图估计人体与障碍物的置信度和坐标。跟踪支路用人体初始坐标裁剪图像，CANN 输出跟踪坐标，据此得到用于方向控制的跟踪角。 麦克风输入转换为 510 个语音特征。语音 SNN 有七个输出类别，包括噪声。图 4b 区分送往 NSM 的语音识别信号与送往语音命令执行模块的命令。

NSM 接收检测、语音识别和混合模式功能核的反馈。它依据状态向视觉模块发使能信号，向下游混合模式功能核发动作信号，例如要求避障。 平衡控制 MLP 根据目标角、调整角、角速度和车速等量计算 φ₃。电机控制器接收这个角度并驱动电机。 [图 4b](https://aiichironakano.github.io/cs653/Pei-ArtificialGeneralIntelligenceChip-Nature19.pdf#page=5) · [扩展数据表 3](https://aiichironakano.github.io/cs653/Pei-ArtificialGeneralIntelligenceChip-Nature19.pdf#page=19)
