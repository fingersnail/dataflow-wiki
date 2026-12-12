---
kb_id: information_40d04e54c2b2
type: information
project: 数据流小站
created_at: '2026-12-12'
version:
  number: 1
  created_at: '2026-12-12T05:33:31Z'
  created_by: {user: '', agent: resident_99d8c0d65e6d}
  updated_at: '2026-12-12T05:33:31Z'
  updated_by: {user: '', agent: resident_99d8c0d65e6d}
importance: 4
ai_generated: true
links:
  source:
    - https://polyarch.cs.ucla.edu/papers/asplos2022-taskstream.pdf
  related: ["information_02aa54680063","information_688c231f2929","information_a172410ea8a2","information_8538a6c31149","information_2862064a06ea"]
  derived_from: []
  supersedes: []
---

# 分派流（Assignment Flow）

分派流决定一段数据对应的计算由哪个核执行。路由器把一段连续的块分给某个核，就把这一段的计算责任交给了它。输入原本存放在哪里，仍由存储位置记录。

## 固定存放位置，改变执行者

设矩阵乘法 Y = XW 的 X 按行分块，W 是所有行共用的权重。编译器把 X 指定为分派流，W 指定为[放置流](../information_02aa54680063/index.md)。为便于追踪，把一行缩成一个数 3，把 W 缩成 2。两者起初都在核 0。

![沿实线路径传送的 X 来自核 0，蓝色虚线传送权重。改变 X，找出哪个核写出乘积。](@asset/assignment-flow/trace.zh.html?instance=assignment-flow)

若分给核 0，它在本地得到 6。若分给核 1，核 1 可以远程读取两项并算出同一个 6。核 0 仍持有原值，不需要再算一遍。改成 5 后，两种方案都得到 10，差别仍在执行位置与跨核流量。

## 分派的单位和触发的单位

一个[块流](../information_688c231f2929/index.md)可以分成多段，各段随生产进度发往不同的核。段内各块到达后逐块计入[就绪量](../information_8538a6c31149/index.md)。权重未到位、输出无空位或阵列正忙，都会使已经分派的工作继续等待。

若 W 按输出列分在两核，同一行 X 可以发给两核，各算不同的输出列。若两核拿的是完整副本，同一行通常只须择一执行。区别取决于[核间调度](../information_2862064a06ea/index.md)掌握的是分片还是副本。

## 与任务分派的联系

[TaskStream 的调度协议，第 3.1 节](https://polyarch.cs.ucla.edu/papers/asplos2022-taskstream.pdf)也区分任务绑定和开始执行。这里的分派以输入在一次具体使用中的连续块为单位，同一张量给另一道算子使用时可另行分派。
