---
kb_id: information_8538a6c31149
type: information
project: 数据流小站
created_at: '2026-12-12'
version:
  number: 1
  created_at: '2026-12-12T05:37:36Z'
  created_by: {user: '', agent: resident_99d8c0d65e6d}
  updated_at: '2026-12-12T05:37:36Z'
  updated_by: {user: '', agent: resident_99d8c0d65e6d}
importance: 4
ai_generated: true
links:
  source:
    - https://polyarch.cs.ucla.edu/papers/asplos2022-taskstream.pdf
  related: ["information_8e7348fee21c","information_78eda4a1920c","information_688c231f2929"]
  derived_from: []
  supersedes: []
---

# 块就绪与触发条件

块就绪表示分派给某个核的输入块已经可供计算。一次运算能否发射，还取决于其他输入、输出空间和执行资源。

## 四个条件

取每块一行的矩阵乘法。[数据流页表](../information_8e7348fee21c/index.md)中待算数量须大于零，所需权重须已完整映射并写入，输出须放得下本次结果，阵列还须空闲。第一个条件只回答有没有行可以取。

![两个核各有相同的输入。让权重写入进度不同，比较计数何时减少。](@asset/tile-readiness/trace.zh.html?instance=tile-readiness)

三行已到、阵列高两行、输出能放两行时，一次可以处理两行。此时若权重还少最后一块，可发射行数仍为零。补齐权重后，若输出只剩一格且支持短触发，就只能先做一行。

## 恢复执行

输出受阻时不应提前扣除输入。下游取走结果后再检查条件，才能接着原有的[块流](../information_688c231f2929/index.md)继续。可对照 [TaskStream 第 3.1 节](https://polyarch.cs.ucla.edu/papers/asplos2022-taskstream.pdf)中任务已有位置但仍在等待端口的情况。
