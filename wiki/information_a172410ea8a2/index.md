---
kb_id: information_a172410ea8a2
type: information
project: 数据流小站
created_at: '2026-12-12'
version:
  number: 1
  created_at: '2026-12-12T05:34:56Z'
  created_by: {user: '', agent: resident_99d8c0d65e6d}
  updated_at: '2026-12-12T05:34:56Z'
  updated_by: {user: '', agent: resident_99d8c0d65e6d}
importance: 4
ai_generated: true
links:
  source:
    - https://polyarch.cs.ucla.edu/papers/asplos2022-taskstream.pdf
    - https://weiya711.github.io/publications/asplos2026step.pdf
  related: ["information_89cd81e8b711","information_40d04e54c2b2","information_02aa54680063","information_78eda4a1920c","information_c0938d36f479"]
  derived_from: []
  supersedes: []
---

# 全动态数据流（Fully Dynamic Dataflow）

全动态数据流把两个决定留到运行时，一段工作由哪个核执行，以及已到达的输入何时组成一次计算。程序依然可以预先规定算子、依赖和可选的调度策略。

## 数据到齐与执行位置

[动态数据流模型](../information_89cd81e8b711/index.md)能区分同一个节点的多次调用。假如它们都只能在核 0 上执行，触发顺序仍可以是动态的。再允许路由器把新来的行交给核 1，执行位置也成为运行时选择。

![假定两核都有完整权重，每行工作相同。增加一行，对照每核分得的行号。](@asset/fully-dynamic/trace.zh.html?instance=fully-dynamic)

图中另设一个局部选择时刻 4.4，每行在金色标记到达时就绪。假设阵列可同时执行两行，此刻固定分派已收到第 1、2 行，轮转时核 0 只收到第 1 行。

若改成每次只能执行一行，三个等长任务固定到核 0 需要三个串行时段。两核同时可用且忽略通信时，轮转分派只需两个时段。若每个任务需要的权重只在核 0，远程读可能抵消节省的时间。

## 从编译到执行

以矩阵乘法为例，编译器指定哪一个输入作[分派流](../information_40d04e54c2b2/index.md)，给[放置流](../information_02aa54680063/index.md)初始位置。运行时[主动路由器](../information_c0938d36f479/index.md)划分连续段，核在本地选取就绪块形成[一次触发](../information_78eda4a1920c/index.md)。权重初始位置和后续任务分布因此可以分别调整。

可对照 [TaskStream](https://polyarch.cs.ucla.edu/papers/asplos2022-taskstream.pdf) 的任务绑定与 [STeP](https://weiya711.github.io/publications/asplos2026step.pdf) 的动态流形状。任务粒度、形状和执行位置是可分别考察的维度。
