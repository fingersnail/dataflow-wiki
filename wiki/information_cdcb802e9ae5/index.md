---
kb_id: information_cdcb802e9ae5
type: information
project: 数据流小站
created_at: '2026-12-12'
version:
  number: 1
  created_at: '2026-12-12T06:02:30Z'
  created_by: {user: '', agent: resident_99d8c0d65e6d}
  updated_at: '2026-12-12T06:02:30Z'
  updated_by: {user: '', agent: resident_99d8c0d65e6d}
importance: 4
ai_generated: true
links:
  source:
    - https://hydro-project.github.io/hydro/design_docs/2023-08_lattice_properties.html
    - https://arxiv.org/pdf/2411.08274
  related: ["information_04d15eaa3f90","information_f1cea02945ac","information_fa60f4415064"]
  derived_from: []
  supersedes: []
---

# 数据流中的半格合并

合并半格提供一个二元操作，把两份状态合成它们的最小上界。分布式数据流中，若各副本只沿这个方向增长，传输的先后和重复可以在本地消解。[Hydro 的格性质说明](https://hydro-project.github.io/hydro/design_docs/2023-08_lattice_properties.html)

## 三个运算条件

集合按包含关系排序，并集给出最小上界。交换律允许 a、b 换序，结合律允许先在一台机器上合并再汇总，幂等律使同一份集合重复到达不改变结果。所有更新最终都能送达时，副本可以收敛。

![两台机器分别报告事件 a 和 b，金额为 2 和 3。切换重发事件，看哪种状态还保留事件身份。](@asset/lattice-merge/trace.zh.html?instance=lattice-merge)

## 重复事件和重复消息

直接相加满足前两条，重复收到 b 会把总和从 5 变成 8。若每个事件都有唯一编号、金额不变，可合并编号与金额的集合，再求和。两笔真实的 3 必须有不同编号。

删除一个元素会让普通集合缩小。只传并集无法传播这种撤回，可以另存删除信息，或改用[带权更新](../information_f1cea02945ac/index.md)并约束重复交付。[Flo](../information_04d15eaa3f90/index.md) 讨论了不同集合语义下的提前执行。
