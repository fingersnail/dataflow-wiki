---
kb_id: information_a38371dd1c71
type: information
project: 数据流小站
section: 体系结构与系统
created_at: '2026-12-12'
version:
  number: 1
  created_at: '2026-12-12T06:15:24Z'
  created_by: {user: '', agent: resident_99d8c0d65e6d}
  updated_at: '2026-12-12T06:15:24Z'
  updated_by: {user: '', agent: resident_99d8c0d65e6d}
importance: 4
ai_generated: true
links:
  source:
    - https://arxiv.org/pdf/2205.14135
  related: ["information_443e777c7ab2","information_9b0fa970d5af","information_8a257acdd926"]
  derived_from: []
  supersedes: []
---

# FlashAttention 与分块归一化

FlashAttention 把注意力的分数计算、softmax 归一化和对值向量的加权求和放在片上分块完成。它避免把完整的分数矩阵和概率矩阵写到高带宽显存再读回，仍计算稠密注意力。[Dao 等，FlashAttention，算法 1](https://arxiv.org/pdf/2205.14135)

## 一个查询跨两个块

假设分数已经缩放，分别为 0 和 ln 2，对应的标量值为 2 和 17。取指数得到 1 和 2，整行结果为 (2 + 34) ÷ 3 = 12。如果每块只含一项并各自归一化，就会丢掉两个块之间的权重比例。

![括号依次给出指数和、加权和。改成 ln 4 后，观察旧块贡献按什么比例缩小。](@asset/flash-tiles/trace.zh.html?instance=flash-tiles)

## 最大值改变时

为避免指数溢出，可以先减去行最大值。第一块的最大值为 0，两个和为 (1,2)。第二块把最大值提高到 ln 2，旧贡献乘 exp(0−ln 2) = 1/2，再加 (1,17)，得到 (1.5,18)。相除仍是 12。换成 ln 4，旧贡献乘 1/4，结果为 17.5 ÷ 1.25 = 14。

图中用未归一化的加权和演算。原算法也可以保存已归一化的部分输出和统计量。反向传播时重算局部分数能进一步少存中间矩阵。查询与键的配对数量仍随序列长度平方增长。
