---
kb_id: information_c19e14919cf8
type: information
project: 数据流小站
section: 体系结构与系统
created_at: 2026-12-11
version:
  number: 3
  created_at: "2026-12-11T10:29:04.472Z"
  created_by: {user: "", agent: resident_a815cef8055c}
  updated_at: "2026-12-11T12:31:25.566Z"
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

[独立图文页（含静态机制图和分步示例）](index.html)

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

## 向量通道、地址生成与归约网络

### 一个并行模式怎样跨过单元边界？

Plasticine 用可重配置的计算与存储单元实现嵌套的并行模式。PCU 的多条算术通道可并行处理一批元素，流水级之间可配置运算和连接。归约树适合把一批局部结果缩成较少的值。PMU 则有地址计算、控制和可分体的片上暂存；它决定某拍实际能供应哪些字。标量、向量和控制通信有不同的传送需求。把一个 map 算子映射到足够多的乘法器，仅完成了计算映射，仍要同时构造地址流、端口与路由。[Prabhakar 等，图 3–5](https://stanford-ppl.github.io/website/papers/isca17-raghu-plasticine.pdf#page=5)

### 连续和跨步访问为何能占用不同端口数？

设每个存储体每拍读一个字，字地址 a 归入 a mod B 号体。四条通道同时请求一批数据时，每个不同体号可服务一项；同体的其他请求留到以后。增加通道数只有在存储体和连线都能同时供数时才有用。实验设内存中地址 a 保存整数 a+1，等整批到齐再显示平方和。步长改变了所读取的数据，因此比较供数能力应看**同一组地址的服务拍数**，而不以和的大小作性能指标。模映射和每体单端口是教学限制，并不代表论文支持的全部布局和访问模式。

![改步长与存储体数，观察向量批次的实际供数](@asset/plasticine-map-reduce/experiment.zh.html?instance=plasticine-map-reduce-lab)

无脚本读数：四通道、步长 2 请求地址 0、2、4、6，四个值为 1、3、5、7，平方和为 84。两体时都命中体 0，需四拍；改为四体后命中 0、2、0、2，两拍供齐，和仍为 84。
