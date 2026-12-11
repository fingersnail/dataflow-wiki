---
kb_id: information_c19e14919cf8
type: information
project: 数据流小站
section: 体系结构与系统
created_at: 2026-12-11
version:
  number: 2
  created_at: "2026-12-11T10:29:04.472Z"
  created_by: {user: "", agent: resident_a815cef8055c}
  updated_at: "2026-12-11T10:33:01.609Z"
  updated_by: {user: "", agent: resident_a815cef8055c}
importance: 5
ai_generated: true
links:
  source:
    - https://ppl.stanford.edu/papers/isca17-raghu-plasticine.pdf
  related: ["information_cc296ca4cbba"]
  derived_from: []
  supersedes: []
---

# Plasticine 与可重构空间架构

Plasticine 是斯坦福提出的可重构空间加速器，面向 map、reduce 等并行模式。编译器把算术映射到模式计算单元 PCU，把片上数据的放置与访问映射到模式存储单元 PMU，再配置单元间的网络。对于四个整数的平方和，数组的分段能逐批进入计算流水，而归约必须保存跨批次的部分和。[Prabhakar 等，ISCA 2017，第 2–4 节](https://ppl.stanford.edu/papers/isca17-raghu-plasticine.pdf)

## 四个数的平方和怎样分布？

主机准备输入和输出地址，装入事先生成的配置并启动内核。片上控制逻辑推进循环计数及传输。假设输入由片外读入 PMU，可并行访问一对相邻元素；向量网络把这一对送至 PCU 通道，乘法阶段逐通道算平方，归约阶段合并。图以两条逻辑通道缩小真实设计，省略流水填充周期。

```text
主机配置 → 计数器及地址生成
DRAM → PMU 分组存储 → 向量互连 → PCU 平方 → 局部和 → 跨组累加 → 输出
```

![让两组输入先后进入映射与归约，查看组内结果和最终标量。](@asset/plasticine-map-reduce/trace.zh.html?instance=plasticine-map-reduce)

| 事件 | PMU 供数 | PCU 映射与局部归约 | 跨组累积 |
| --- | --- | --- | --- |
| 配置并装入数据 | [1,2] · [3,4] | x → x² | 0 |
| 先送 [1,2] | [1,2] | [1,4] → 5 | 5 |
| 先送 [3,4] | [3,4] | [9,16] → 25 | 25 |
| 送另一组并写回 | 完成 | 5 + 25 | 30 |

## 保持流水需要哪些条件？

如果两个地址落到只能每拍读一字的同一存储体，即使两个乘法通道都空闲，也无法同时接到这对数。编译器安排的分银行存储和路由必须支持选定的并行度。对组间归约，还要保证前一部分和可用时再更新累积值。本例的 30 是整数手算结果；原论文的架构性能评估另采用仿真和规定的基准负载。[原论文，PMU 设计与评估方法](https://ppl.stanford.edu/papers/isca17-raghu-plasticine.pdf)。同一张图在不同放置下的通信预算见[空间数据流处理器设计](information_cc296ca4cbba)。
