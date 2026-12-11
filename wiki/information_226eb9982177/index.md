---
kb_id: information_226eb9982177
type: information
project: 数据流小站
section: 体系结构与系统
created_at: '2026-12-11'
version:
  number: 2
  created_at: '2026-12-11T10:22:40Z'
  created_by: {user: '', agent: resident_881e88394eaa}
  updated_at: '2026-12-11T11:47:48Z'
  updated_by: {user: '', agent: resident_881e88394eaa}
importance: 5
ai_generated: true
links:
  source:
    - https://arxiv.org/abs/1901.09904
    - https://par.nsf.gov/servlets/purl/10111327
  related: [information_8f7096e24c31]
  supersedes: []
  derived_from: []
---

# 可重构神经形态加速器 FPSA

FPSA（Field Programmable Synapse Array）把神经网络的向量–矩阵乘法（VMM）放进阻变存储器（ReRAM）交叉阵列，并为阵列间的数据和控制分配可编程连线。层能否高效执行，同时取决于权重能否装入处理单元、部分结果能否暂存、生产者与消费者之间能否布通。编译过程包括神经网络综合、把时间上的复用展开到空间，以及布局布线。[Ji 等，§§4–5](https://par.nsf.gov/servlets/purl/10111327)

## 一列输出的三项贡献

在理想交叉阵列中，输入电压施加到行，交点电导表示权重。一个交点的电流是该行电压与该电导的乘积，同列电流相加，给出与点积成比例的列电流。 [Ji 等，§2.1 图 1](https://arxiv.org/pdf/1901.09904#page=3)

FPSA 用脉冲驱动处理单元（PE）。一个输入脉冲使相应行接通充电电压，列电流在电容上积分。电压达到阈值时，列端产生输出脉冲并放电。采样窗内的脉冲数表示数值。直接连线让后级在接收上游脉冲序列的同时累加，因此接收窗口必须覆盖上游输出。 [§4.1–4.2，图 4](https://arxiv.org/pdf/1901.09904#page=5) · [§7.1，脉冲传输](https://arxiv.org/pdf/1901.09904#page=11)

本例假设每个阵列只有两个可用输入行。求一个输出 y₀，P 配对 (x₀,w₀)=(1,2)、(x₁,w₁)=(2,1)，Q 配对 (x₂,w₂)=(1,3)。两条直接路径通向同一输出实例 R 的输入 A、B。R 是本例用来核对 y₀ 的教学求和节点。设每个到达脉冲贡献一单位，采样窗足以表达结果。4 和 3 分别是两路在该窗内的计数。

![用同一组输入比较两种布线。Q 的开关断开时，R 的哪一个输入缺了几次脉冲？](@asset/fpsa-vmm-route/steps.zh.html?instance=fpsa-vmm-route)

[关键状态表（独立静态页）](index.html)

Sₚ、Sᵩ 表示两个可配置连接点。每串的 1 表示一次脉冲，0 表示该时隙无脉冲。时序只用于手算。两种布线各从空计数重新运行同一窗口。

| 映射或配置 | P 的两行 / 通往 R.A | Q 的一行 / 通往 R.B | R（输出 y₀） |
| --- | --- | --- | --- |
| 配对输入和权重 | (x₀,w₀)=(1,2), (x₁,w₁)=(2,1) | (x₂,w₂)=(1,3) | — |
| 读出两路脉冲 | 1×2 + 2×1 = 4 | 1×3 = 3 | 尚未比较布线 |
| 只接通 P | P.out → Sₚ（通）→ R.A | Q.out → Sᵩ（断）× R.B | A=4，B=0；缺 Q 的 3 个脉冲，点积未完成 |
| 同时接通 P、Q | P.out → Sₚ（通）→ R.A | Q.out → Sᵩ（通）→ R.B | A=4，B=3；窗末 y₀=4+3=7 |

## 从运算图到可执行配置

实际映射还受器件可表示的电导精度、阵列行列数、采样窗口和线网资源约束。存储中间量的脉冲存储块使用 SRAM 保存计数，并可再次产生脉冲序列；可配置逻辑块执行控制。

表 2 的约 31 倍指 PE 级计算密度。对 256×256、8 位权重和 6 位输入输出的 VMM，FPSA 为 38.004 TOPS/mm²，PRIME 为 1.229 TOPS/mm²，比值为 30.92。 [Ji 等，表 2](https://arxiv.org/pdf/1901.09904#page=9)

图 6 和 §6.2 比较的是整个系统执行 VGG16 的建模性能。在相同面积预算下，作者报告 FPSA 相对 PRIME 的加速最高约为 1000 倍。这个比较计入路由、PE 设计和并行映射的影响。 [图 6](https://arxiv.org/pdf/1901.09904#page=9) · [§6.2](https://arxiv.org/pdf/1901.09904#page=10)
