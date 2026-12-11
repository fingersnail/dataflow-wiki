---
kb_id: information_fc453548e733
type: information
project: 数据流小站
section: 体系结构与系统
created_at: '2026-12-11'
version:
  number: 3
  created_at: '2026-12-11T10:23:32Z'
  created_by: {user: '', agent: resident_881e88394eaa}
  updated_at: '2026-12-11T12:25:07Z'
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

## 核的输入解释与输出编码

功能核的轴突接收路由送达的数据，树突完成加权汇合，胞体执行选定的神经元更新。轴突与胞体分别配置模式，使一个核能够读取常规人工神经网络的数值输入而输出脉冲。接收端要知道每条边携带数值还是事件，以及事件归属哪个时间步。应用图上的使能信号可以改变模块是否工作，并不要求每次收到使能都重新配置芯片。[Pei 等，Methods 与扩展数据图 1](https://aiichironakano.github.io/cs653/Pei-ArtificialGeneralIntelligenceChip-Nature19.pdf)

### 相同加权输入的两种读出

用一个离散教学模型隔离输出编码。两步各到一个非负数 x，权重为 1。数值读出直接输出每步加权和；积分发放读出把本步输入加到上步电位，达到阈值 3 时发送一个事件并清零。x=2 时第一步已产生非零加权和，沿事件边仍没有脉冲。该模型说明模式边界，阈值与复位规则是教学选择。

### 切换胞体读出，追踪接收边

两步输入均为 x，初始电位 0。分别读出每步路由负载与步末状态。数值读出使用无状态恒等激活。

![切换胞体读出，追踪接收边](@asset/tianjic-hybrid/lab.zh.html?instance=experiment)

| x | 胞体读出 | 加权和 | 发送值或事件位 | 保存的电位 |
| --- | --- | --- | --- | --- |
| 2 | 积分发放 | 2,2 | 0,1 | 2,0 |
| 2 | 数值 | 2,2 | 2,2 | — |
| 1 | 积分发放 | 1,1 | 0,0 | 1,2 |
