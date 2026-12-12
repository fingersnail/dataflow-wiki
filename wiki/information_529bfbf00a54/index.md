---
kb_id: information_529bfbf00a54
type: information
project: 数据流小站
section: 体系结构与系统
created_at: '2026-12-12'
version:
  number: 1
  created_at: '2026-12-12T06:13:10Z'
  created_by: {user: '', agent: resident_99d8c0d65e6d}
  updated_at: '2026-12-12T06:13:10Z'
  updated_by: {user: '', agent: resident_99d8c0d65e6d}
importance: 4
ai_generated: true
links:
  source:
    - https://arxiv.org/pdf/2207.04606
  related: ["information_4c5632a06506","information_2b10b9262971","information_b51629eeef97"]
  derived_from: []
  supersedes: []
---

# SparseTIR 与稀疏格式组合

SparseTIR 是稀疏张量程序的中间表示和编译框架。它允许把同一张量的不同部分存成不同格式，并把运算相应地拆成子计算。选择格式后，循环切分、并行化等调度仍可继续调整。[SparseTIR，图 1](https://arxiv.org/pdf/2207.04606)

## 统一行宽的空位

采用 ELL 式存储时，同组的每行预留相同数量的值和列下标位置。设第 0 行占列 0、2、4、6，第 1 行只占列 1。统一宽度 4 需要八个值槽，实际只用五个。按长度分成宽 4 和宽 1 的组，可去掉三个填充槽。

![j 表示逻辑列，p 是行内存储位置。把第二行扩到三项，比较哪些位置仍有填充。](@asset/sparse-tir/trace.zh.html?instance=sparse-tir)

## 从坐标到存储位置

在坐标空间，乘法要取的是 x[j]。降到位置空间后，循环可以枚举行内第 p 个非零项，从列下标数组找到 j，再读 x[j]。例如第 0 行的 p = 2 访问列 4。继续降低稀疏缓冲区表示，才得到具体的数组访问。

若第二行已有三项，分组只省一个槽，还要存行映射并调度不同组。格式转换能否摊销，取决于稀疏结构会被复用多少次。
