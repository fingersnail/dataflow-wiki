---
kb_id: information_17edd8de12f5
type: information
project: 数据流小站
section: 体系结构与系统
created_at: '2026-12-12'
version:
  number: 1
  created_at: '2026-12-12T10:10:00Z'
  created_by: {user: '', agent: resident_99d8c0d65e6d}
  updated_at: '2026-12-12T10:10:00Z'
  updated_by: {user: '', agent: resident_99d8c0d65e6d}
importance: 4
ai_generated: true
links:
  source:
    - https://arxiv.org/pdf/1901.10351
  related: ["information_8c760cb2f165","information_4b0acd4f520c","information_f061784cc361"]
  derived_from: []
  supersedes: []
---

# PUMA 的矩阵向量指令合并

PUMA 是可编程的忆阻器推理加速器。一个核可包含多个矩阵向量乘法单元（MVMU）。编译器把能够并行执行的矩阵向量乘法（MVM）合进一条指令，让多个单元同时开始工作。MVM 指令的掩码操作数指定这次要启动哪些单元。[Ankit 等，PUMA，第 5.3.2 节](https://arxiv.org/pdf/1901.10351)

## 同核、不同单元、互不依赖

用一维向量演示。单元 A 计算 2×3，单元 B 计算 3×4。若输入都已备好，可以同轮发射，得到 6 和 12。若 B 改为使用 A 的输出，则 B 必须等 6 产生后才能得到 18。两块阵列即使都已写好权重，数据依赖仍然存在。

![切换 B 的输入，观察 6 是否经过中间连线。图中一轮只计一次发射，不代表具体时钟周期。](@asset/puma-issue/trace.zh.html?instance=puma-issue)

## 为什么还要看结果何时被读

若 B 的结果很晚才会用到，提早产生它就得长期占用寄存器。PUMA 优先考虑同一个大矩阵乘法拆出的子块，并关注结果使用时刻。这里优化的是发射和寄存器压力，[ISAAC 的位串行](../information_4b0acd4f520c/index.md) 则讨论一次乘法内部的多轮读出。
