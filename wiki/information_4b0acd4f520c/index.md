---
kb_id: information_4b0acd4f520c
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
    - https://svivek.com/research/publications/shafiee2016isaac.pdf
  related: ["information_8c760cb2f165","information_17edd8de12f5","information_f061784cc361"]
  derived_from: []
  supersedes: []
---

# ISAAC 的位串行输入与移位累加

ISAAC 是将卷积网络各层映射到[电阻交叉阵列](../information_8c760cb2f165/index.md)的推理加速器。它把多位输入拆成位平面，每轮用每个输入的一位驱动对应行。列读出得到这一位平面的加权和，数字电路按位权组合各轮结果。[Shafiee 等，ISAAC，图 2 和位串行输入分析](https://svivek.com/research/publications/shafiee2016isaac.pdf)

## 为什么第二轮要乘二

用两位无符号数举例，列权重为 2、3。输入 3 和 2 分别写成 11 和 10。先送最低位 [1,0]，列和为 2。再送高位 [1,1]，列和为 5。高位代表两个单位，要把 5 左移一位再与 2 相加，得到 12，等于 3×2+2×3。

![把第二个输入改成 1。两轮列和交换位置，最终结果为什么也改变了？](@asset/isaac-bits/trace.zh.html?instance=isaac-bits)

## 时间与转换精度

论文分析的一位 DAC 方案需要 16 轮处理 16 位输入。一个计算块里还有采样保持、共享 ADC 和移位累加部件。权重位宽超过单元存储能力时，也要跨列组合。图中只展开了输入的位权，省略权重拆分和符号处理。
