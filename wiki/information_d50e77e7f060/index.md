---
kb_id: information_d50e77e7f060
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
    - https://doi.org/10.1126/scirobotics.abk2948
  related: ["information_6fafbb572aa5","information_91e7152a9bee","information_ff9e250594e1"]
  derived_from: []
  supersedes: []
---

# 天机芯 X 的虚拟分组与即时原语

[天机芯 X](../information_6fafbb572aa5/index.md) 通过配置寄存器把物理核划分成虚拟组。相位组内的核共享相位执行周期，多个相位组可组成一步组，共享时间步触发周期。这样，一项[活动](../information_91e7152a9bee/index.md)可以拆成多个相位组，不同任务也能在不同步组中独立推进。[Ma 等，图 3C–F](https://doi.org/10.1126/scirobotics.abk2948)

## 共享时间步仍可错开相位

假设四个核在同一步组中。C0 和 C1 同时开始一个相位，C2 和 C3 也要彼此同步。两对核之间可以错开。若强制每个相位都等齐四核，较快的一对就要在每个边界等待较慢的一对。

## 跨组请求如何生效

核通常周期执行静态原语序列。另一项活动可以发来即时原语索引。交互路由器把索引放入队列并返回确认，控制器从队首取出索引，执行对应原语。发送端收到的确认表示请求已接收，不能用它证明操作已经完成。

![示例让控制器稍后才取队首。切换索引，停在确认帧，看队列里还有什么。](@asset/instant-primitive/trace.zh.html?instance=instant-primitive)

图中索引是示意编号。相比[数据到达](../information_ff9e250594e1/index.md)，这里传达的是让对方执行哪项操作的请求。
