---
kb_id: information_d85140e8b9c7
type: information
project: 数据流小站
section: 体系结构与系统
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
  related: ["information_fc453548e733","information_52673b947984","information_9b050e4c91b3","information_6fafbb572aa5"]
  derived_from: []
  supersedes: []
---

# NeuroGPR 多模态地点识别

NeuroGPR 是用多种传感器判断机器人是否回到已知地点的系统。两段走廊外观相像时，单张照片很难区分它们。转弯时的亮度变化、朝向和相对运动时间可以给出额外线索。这里的多条计算路径最终服务于同一个地点判断。[Yu 等，Science Robotics，图 2](https://doi.org/10.1126/scirobotics.abm6996)

## 硬件连接和网络连接

动态视觉传感器（DVS）、RGB-D 相机和惯性测量单元（IMU）接到 Jetson Xavier NX 主机。主机预处理数据，并把输入交给[天机芯](../information_fc453548e733/index.md)上运行的多模态混合神经网络。论文使用的是 Tianjic，另有研究用 [TianjicX](../information_6fafbb572aa5/index.md) 探索并发任务调度。

网络中，图像帧交给卷积网络 CNN，视觉事件交给脉冲网络 SNN。另有三个[连续吸引子网络](../information_52673b947984/index.md)表示相对位置、航向和运动时间。机器人停下时，相对运动时间保持不变，以免把原地等待也计入行进时间。因此，三种传感器与五路特征之间没有简单的一一对应关系。

![在帧 F 与事件 E 之间切换。只突出所选路径，其他路径仍参与计算。z 表示特征，μ 表示群体平均活动。](@asset/neurogpr-streams/trace.zh.html?instance=neurogpr-streams)

## 多路输入怎样给出一个判断

各路特征投向[多尺度液态状态机](../information_9b050e4c91b3/index.md)的不同区域，区域之间交换脉冲。线性分类器根据池中神经元的群体平均活动读出地点。视觉线索减弱时，剩余通路能否消除歧义还取决于场景和训练数据。
