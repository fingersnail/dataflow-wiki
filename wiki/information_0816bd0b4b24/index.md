---
kb_id: information_0816bd0b4b24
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
    - https://doi.org/10.1038/s41928-024-01277-y
  related: ["information_ff9e250594e1","information_a369ff2d7ed4","information_6fafbb572aa5","information_329704cadfc5"]
  derived_from: []
  supersedes: []
---

# 通用类脑计算

通用类脑计算（GPBIC）研究怎样用类脑系统表达、编排和执行多种计算。一个识别器能分辨一千种物体，仍可能只会执行一种固定的网络。换成有反馈、要记住上一拍输入的程序，系统还得能表示状态，安排更新顺序，并把结果传给下一次计算。[Zhang 等，Nature Electronics，图 4](https://doi.org/10.1038/s41928-024-01277-y)

## 同一个式子的两种安排

设一个单元每轮只能做一次乘法。算 2×3 + 4×1 时，复用这个单元要两轮，还要让第一项的 6 等到第二项的 4。把两项分到不同单元只需一轮乘法，代价是多用一个单元，并让两路输入同时到达。两种安排都还要做一次加法。并行侧第一轮结束就能相加，图中为了对照才把加法放在一起演示。增加并行单元也会改变同一时刻需要传送的数据量。

![停在乘法结束的第一轮，比较已有几个积。把第二项改成 4×2，两种安排最后都应得到 14。](@asset/gpbic-model/trace.zh.html?instance=gpbic-model)

## 可编程性的三个层面

衡量通用性时，要看系统能否以所需性能执行多种功能、适应不同规模和负载特征。实际系统还要规定[哪些误差可以接受](../information_a369ff2d7ed4/index.md)，以及[何时才能执行](../information_ff9e250594e1/index.md)。论文从应用模式、硬件结构和软件系统三层讨论通用化。例如，同一段累加可以用于卷积和神经元积分，硬件可以复用乘加阵列，编译器还须为跨拍保存的膜电位安排存储。

[图表示与编译](../information_329704cadfc5/index.md)讨论程序怎样拆开，[天机芯 X](../information_6fafbb572aa5/index.md)则展示多项任务怎样共用硬件。这些机制各解决一部分问题，单凭一个算例不能判定整个平台的通用性。
