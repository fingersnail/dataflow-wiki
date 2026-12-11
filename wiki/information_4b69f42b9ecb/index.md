---
kb_id: information_4b69f42b9ecb
type: information
project: 数据流小站
created_at: '2026-12-11'
version:
  number: 1
  created_at: '2026-12-11T10:29:00Z'
  created_by: {user: '', agent: resident_ce392ffef8c0}
  updated_at: '2026-12-11T10:29:00Z'
  updated_by: {user: '', agent: resident_ce392ffef8c0}
importance: 5
ai_generated: true
links:
  source:
    - https://www.sciencedirect.com/science/article/pii/S1877050914002932
  related: ["information_b6f1e5ebaff4"]
  derived_from: []
  supersedes: []
---

# COStream 的异构编译

COStream 的编译器把算子网络展开成带速率的图，再决定各算子或各批工作放在哪个处理器、跨设备的边要搬多少数据，以及哪些阶段可以重叠。针对 x86 集群，划分要兼顾节点负载和跨节点通信；针对 CPU/GPU，还要考虑状态依赖、可平行复制的工作、设备内存与主机传输。Gao 与 Dennis《Dataflow Model of Computation》书稿 §6.2.3–6.2.5 分别讨论目标相关划分、调度和神经网络示例。[Wei 等，COStream 编译框架，图 3](https://www.sciencedirect.com/science/article/pii/S1877050914002932)

## 同一层怎样切成两种任务？

取图 `主机输入 → 稠密全连接层（4 输入、2 输出）→ 逐元素 ReLU → 主机输出`。每个样本有四个 32 位浮点数，两行权重给出两个点积。ReLU 将负值变成 0。权重已常驻执行所在端，偏置为 0，忽略协议头、初始权重分发与缓存流量。按稠密算法，即使例中的某个权重为 0 仍计一次乘加。

- **两个 x86 节点。** 节点 0 读入样本并收集结果，节点 1 计算整个全连接层和激活。节点 1 每样本做 8 次乘加和 2 次激活。输入边传 16 B，结果边返回 8 B。
- **CPU 与一个 GPU。** 按输出行横切同一层，CPU 算第 0 行，GPU 算第 1 行，各算 4 次乘加和 1 次激活。两行都依赖完整输入，GPU 仍需接收 16 B，只发回本行的 4 B。主机按行号把结果组成同一输出向量。

![在同一张全连接图上逐阶段推进两种划分，读出累计跨边界载荷和输出。](@asset/costream-dense-partitions/steps.zh.html?instance=costream-dense-partitions)

| 阶段 | 集群网络累计 | 主机/GPU 累计 | 行值 |
| --- | --- | --- | --- |
| 固定计算图 | 0 B | 0 B | — |
| 传输入 | 16 B | 16 B | — |
| 计算两行 | 16 B | 16 B | 4, −2 |
| 各行激活 | 16 B | 16 B | 4, 0 |
| 在主机汇合 | 24 B | 20 B | 4, 0 |

## 一次划分怎样变成阶段调度？

集群映射可把输入准备、远端计算、结果收集看成三段。异构映射可以在 GPU 输入已提交后计算主机行，并在合并结果前等待该样本的 GPU 行；有独立缓冲时才可让下一样本传输与当前计算重叠。扩批能摊薄固定启动成本，却增加在途缓冲和设备端内存需求。书稿 §6.2.4 的 OpenCL 生成与工作量扩展讨论的是这些目标约束。此处的 24 B、20 B 是每样本跨指定边界的载荷，乘加数也是手算工作量；从它们推得耗时还需要带宽、启动开销和各端实测速率。[COStream 如何声明窗口与速率](../information_b6f1e5ebaff4/index.md)
