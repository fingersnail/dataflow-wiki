---
kb_id: information_7b2b359cc414
type: information
project: 数据流小站
section: 体系结构与系统
created_at: '2026-12-12'
version:
  number: 1
  created_at: '2026-12-12T06:08:24Z'
  created_by: {user: '', agent: resident_99d8c0d65e6d}
  updated_at: '2026-12-12T06:08:24Z'
  updated_by: {user: '', agent: resident_99d8c0d65e6d}
importance: 4
ai_generated: true
links:
  source:
    - https://arxiv.org/pdf/2404.04815
  related: ["information_4ca4c65ff73b","information_a1f6e680e66a","information_8a257acdd926"]
  derived_from: []
  supersedes: []
---

# Allo 的可组合硬件调度

Allo 把算法和面向硬件的调度分开描述，再把各个计算核的调度组合进更大的设计。一个核做了循环展开，另一个核提供的数组就要有足够的端口来供数。共享数组是两个局部优化相遇的地方。[Allo，PLDI 2024，图 3](https://arxiv.org/pdf/2404.04815)

## 数组分组怎样影响下游

设生产者写入四项 Z，消费者希望一拍读两个数求和。两个存储体各只有一个读端口。连续分组把 0、1 放在一起，2、3 放在一起。循环分组则按下标奇偶分开。

![选取第二个地址。看第一拍哪些值已交付，比较两个操作数读齐所需的拍数。这里不计加法延迟。](@asset/allo-composition/trace.zh.html?instance=allo-composition)

读 0 和 1 时，循环分组可以同时提供两项。换成 0 和 2，连续分组反而能并行。展开倍数相同，访问步长改变了合适的布局。

## 组合调度的接口

编写者可单独定制子函数的流水、展开和数组分组，再用 compose 组合。调用处传入的实际数组与形参需要兼容。论文展示了同一计算核因调用处的分组不同而被综合成两份的情况。检查能否复用硬件，要沿调用关系追踪这些布局。
