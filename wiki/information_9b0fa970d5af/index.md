---
kb_id: information_9b0fa970d5af
type: information
project: 数据流小站
section: 体系结构与系统
created_at: '2026-12-12'
version:
  number: 1
  created_at: '2026-12-12T06:16:22Z'
  created_by: {user: '', agent: resident_99d8c0d65e6d}
  updated_at: '2026-12-12T06:16:22Z'
  updated_by: {user: '', agent: resident_99d8c0d65e6d}
importance: 4
ai_generated: true
links:
  source:
    - https://arxiv.org/pdf/2310.01889
    - https://arxiv.org/pdf/2205.14135
  related: ["information_a38371dd1c71","information_443e777c7ab2","information_2862064a06ea"]
  derived_from: []
  supersedes: []
---

# 环形注意力（Ring Attention）

Ring Attention 把长序列分布到多台设备。各设备保留自己的查询块 Q，让键和值组成的 KV 块沿逻辑环传递。每到一个新块，设备就能更新本地查询的注意力结果。[Liu、Zaharia 与 Abbeel，ICLR 2024](https://arxiv.org/pdf/2310.01889)

## 三个设备上的一次遍历

假设没有因果掩码，每个 KV 块只有一项，对 Q₀ 的分数都相同。三个值为 2、4、9。设备 0 先处理自己的 2，再从设备 2 收到 9，然后收到经设备 2 转发的 4。三项权重都为 1/3，所以结果为 5。

![蓝色标记携带 KV 块编号。把 V₂ 改为 12，对比只看本地的结果和两次接收后的全局结果。](@asset/ring-attention/trace.zh.html?instance=ring-attention)

第一图刻意限制可见范围。只处理本地块时 Q₀ 始终得到 2，无法计算完整注意力。一般分数不相等时，需要合并[每块的最大值和归一化统计量](../information_a38371dd1c71/index.md)，不能直接平均各块输出。

## 何时能隐藏传输

处理当前块时可以同时向下一台设备发送数据，并为接收留出缓冲。若一次计算用时 3 而通信需要 5，即使完全重叠，下一块也至少要多等 2 个时间单位。环形传输分摊存储，稠密注意力的配对总数仍然保留。
