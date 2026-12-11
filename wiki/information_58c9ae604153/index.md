---
kb_id: information_58c9ae604153
type: information
project: 数据流小站
section: 体系结构与系统
created_at: '2026-12-11'
version:
  number: 1
  created_at: '2026-12-11T10:18:52Z'
  created_by: {user: '', agent: resident_881e88394eaa}
  updated_at: '2026-12-11T10:18:52Z'
  updated_by: {user: '', agent: resident_881e88394eaa}
importance: 5
ai_generated: true
links:
  source:
    - https://research.nvidia.com/publication/2019-03_timeloop-systematic-approach-dnn-accelerator-evaluation
    - https://maestro.ece.gatech.edu/
  related: [information_8f7096e24c31]
  supersedes: []
  derived_from: []
---

# AI 加速器的数据流映射与评价

把同一层网络放到同一台加速器上，交换两层循环就可能改变输入经过存储边界的次数。映射规定哪些迭代同时放到不同处理单元（PE）、哪些依次执行，并规定操作数在哪一级存储驻留。Timeloop 用算子、存储层级与映射描述来搜索可行排程；MAESTRO 用时空映射指令分析复用和资源需求。[Timeloop 论文](https://research.nvidia.com/publication/2019-03_timeloop-systematic-approach-dnn-accelerator-evaluation) · [MAESTRO 项目](https://maestro.ece.gatech.edu/)

## 在固定硬件上改变批分块

两个样本各含两个输入，每个样本产生两个输出，即 Y[b,j]=Σₖ X[b,k]W[k,j]。固定两个 PE，PE j 始终负责输出列 j。每个 PE 有一个权重槽、两个累加槽及一个瞬时输入锁存器。共享缓冲一次广播一个 X 给两个 PE，按缓冲端读取一次计。权重按标量送往目标 PE。输出初值为零，每个结果仅在完成后写回。无缓存、稀疏跳过或跨样本合并写入。

![切换循环次序，比较读数和每个 PE 同时占用的累加槽。](@asset/mapping-loop-order/steps.zh.html?instance=mapping-loop-order)

[关键状态表（独立静态页）](index.html)

| 步骤 | (b,k) 次序 | 读 X / W | 写 Y | 累加槽 / PE |
| --- | --- | --- | --- | --- |
| 逐样本 | 00 01 10 11 | 4 / 8 | 4 | 1 |
| 逐权重 | 00 10 01 11 | 4 / 4 | 4 | 2 |

批块大小为 1 时，外层 b、内层 k，每个 PE 用一个累加槽算完一个样本再算下一个。k 从 1 回到 0 时要换权重，四个不同权重各读两次。批块大小为 2 时，外层 k、内层 b，同一权重连续用于两个样本，每个 PE 须同时留住两个部分和。若每个 PE 只分到一个累加槽，后一排程就须溢写或重新分块。两者都是八次乘加，X 各读四次，但权重读数从八次降到四次，写 Y 均四次。若 X 和 W 为 8 位、Y 为 32 位，共享边界有效流量分别为 28 和 24 字节。

**怎样复核估算。** 可依次列出四对 (b,k)，权重槽中的 k 发生变化时为两个 PE 各记一读；每完成一个样本的最后一项为两个 PE 各记一写。广播仍产生八次 PE 端接收。把接收次数、共享缓冲读数、片外访问分开，才能乘以各层的能耗代价。图给出手算模型；要推算执行时间还须给出存储端口、带宽、通信重叠和启动代价。
