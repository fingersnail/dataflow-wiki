---
kb_id: information_6f859ac9f5ab
type: information
project: 数据流小站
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
    - https://arxiv.org/pdf/2612.04296
  related: ["information_bfa62e94f8ea","information_a369ff2d7ed4","information_9de42622389d"]
  derived_from: []
  supersedes: []
---

# NIR2FPGA 的分阶段电路生成

NIR2FPGA 研究如何从[神经形态中间表示](../information_bfa62e94f8ea/index.md)生成 FPGA 流式电路。它把基本单元区分为连续动力学、离散更新、量化更新和电路四种形式。逐层比较可以定位第一次出现差异的步骤。[Rontionov 等，NIR2FPGA 预印本，2026](https://arxiv.org/pdf/2612.04296)

## 从图到寄存器传输级电路

编译器先把输入图整理成有明确执行次序的前馈结构，核对每条连接两端的张量形状，再把基本单元映射到 sinabs 模拟器。用样本运行离散模型，记录中间值。在给定总位宽下，根据观测范围分配符号位和整数位，余下的位用于小数部分。最后，SpinalHDL 根据规范化的图和量化参数生成寄存器传输级（RTL）电路。把同一组样本送入电路与量化模型，就能比较两者的输出。[论文图 2 和第 IV 节](https://arxiv.org/pdf/2612.04296#page=5)

## 阈值附近的一次翻转

以下是自选定点格式的教学例子。取一个[发放比较器](../information_9de42622389d/index.md)，输入大于或等于阈值时输出 1。离散输入为 0.70，阈值为 0.72，输出为 0。若输入就近舍入到 1/4 的倍数，阈值就近舍入到 1/16 的倍数，两者都成为 0.75，比较结果变成 1。

![改用 0.60，比较量化前后的数值差和发放差。图中网格间距用于演示，不代表工具的默认格式。](@asset/nir-fpga/trace.zh.html?instance=nir-fpga)

## 怎样定位电路差异

若电路同样输出 1，差异已经存在于[量化步骤](../information_a369ff2d7ed4/index.md)。若量化模型输出 1，电路却输出 0，就要对齐流中的同一个样本，检查位宽、比较符号以及流水延迟。一次阈值翻转还可能改变复位状态，让后续多拍都出现差异。
