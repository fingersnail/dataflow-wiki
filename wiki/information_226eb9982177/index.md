---
kb_id: information_226eb9982177
type: information
project: 数据流小站
section: 体系结构与系统
created_at: '2026-12-11'
version:
  number: 1
  created_at: '2026-12-11T10:22:40Z'
  created_by: {user: '', agent: resident_881e88394eaa}
  updated_at: '2026-12-11T10:22:40Z'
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

FPSA（Field Programmable Synapse Array）把神经网络的向量矩阵乘法放进阻变存储器（ReRAM）交叉阵列，并为阵列间的数据和控制分配可编程连线。层能否高效执行，同时取决于权重能否装入处理单元、部分结果能否暂存、生产者与消费者之间能否布通。编译过程包括神经网络综合、把时间上的复用展开到空间，以及布局布线。[Ji 等，§§4–5](https://par.nsf.gov/servlets/purl/10111327)

## 一列输出的三项贡献

理想交叉阵列在行上施加输入，交点电导表示权重，列电流相加。以非负输入 [1,2,1]、权重列 [2,1,3] 为例，逻辑点积为 7。教学上假设每个可用阵列只有两个输入行，因此先在 P 算 1×2+2×1=4，在 Q 算 1×3=3；连接必须将二者汇入归约节点再执行非线性。原论文用一段时间内的脉冲计数表示数值，以降低外围电路代价；一个逻辑整数无须对应一个等幅电压。Gao 与 Dennis《Dataflow Model of Computation》§6.3.4、图 6.31 说明了理想列求和。[FPSA 的处理单元及脉冲编码](https://par.nsf.gov/servlets/purl/10111327)

![先映射三项点积，再追踪两个部分和必须经过的连接。](@asset/fpsa-vmm-route/steps.zh.html?instance=fpsa-vmm-route)

[关键状态表（独立静态页）](index.html)

| 步骤 | P | Q | 归约端 |
| --- | --- | --- | --- |
| 放置权重 | w₀=2, w₁=1 | w₂=3 | — |
| 阵列求和 | 2+2=4 | 3 | — |
| 连接归约 | 4 → | 3 → | 4+3=7 |

## 从运算图到可执行配置

实际映射还受器件可表示的电导精度、阵列行列数、采样窗口和线网资源约束。存储中间量的脉冲存储块使用 SRAM 保存计数，并可再次产生脉冲序列；可配置逻辑块执行控制。论文相对 PRIME 报告的计算密度提高 31 倍、代表性网络推理最高约 1000 倍加速，来自其器件、电路、系统与映射假设下的评估。这个上限不能从教学例子的两个部分和推导，也不等于一块实测芯片的通用加速比。[原论文摘要和评估](https://arxiv.org/abs/1901.09904)
