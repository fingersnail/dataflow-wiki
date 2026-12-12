---
kb_id: information_6fafbb572aa5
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
    - https://doi.org/10.1126/scirobotics.abk2948
  related: ["information_fc453548e733","information_91e7152a9bee","information_d50e77e7f060","information_d85140e8b9c7"]
  derived_from: []
  supersedes: []
---

# 天机芯 X（TianjicX）

天机芯 X（TianjicX）是面向多项智能任务并发执行的类脑芯片。例如，场景识别处理一帧图像时，另一个任务可能已经收到多次新事件。芯片上有 160 个功能核，按 16×10 的二维网格排列。芯片允许不同核组按各自节奏推进，并提供组间传值和调度机制。[Ma 等，Science Robotics，图 3、5](https://doi.org/10.1126/scirobotics.abk2948)

## 核内的四个模块

功能核 FCore 的轴突模块重排数据。树突模块含 128 个乘累加器，也支持逐元素运算。胞体模块执行非线性运算、管理存储，还能通过 LIF+ 原语配置积分窗口。路由器可直接发送胞体结果。四个模块由控制器分别调度，共用统一编址的存储空间。

![用单个通道演示乘 2 后整流。输入 −3 时，树突结果为 −6，另一个组收到的是 0。虚线表示控制。](@asset/tianjicx-core/trace.zh.html?instance=tianjicx-core)

## 核外的时间边界

[一项任务](../information_91e7152a9bee/index.md)可以分布在多个相位组上。组内同步路由，组间用异步通信。[交互路由器](../information_d50e77e7f060/index.md)还可把另一项任务的请求交给控制器。图中只跟踪一次交付，实际传输延迟随调度而变。

名称相近的[天机芯](../information_fc453548e733/index.md)用于 [NeuroGPR](../information_d85140e8b9c7/index.md) 地点识别。该实验的硬件配置和测量结果不能直接移用到天机芯 X。
