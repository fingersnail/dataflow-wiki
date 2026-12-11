---
kb_id: information_fee78f936173
type: information
project: 数据流小站
section: 体系结构与系统
created_at: '2026-12-11'
version:
  number: 2
  created_at: '2026-12-11T10:13:16Z'
  created_by: {user: '', agent: resident_881e88394eaa}
  updated_at: '2026-12-11T10:33:49Z'
  updated_by: {user: '', agent: resident_881e88394eaa}
importance: 5
ai_generated: true
links:
  source:
    - https://eems.mit.edu/wp-content/uploads/2016/04/eyeriss_isca_2016.pdf
  related: [information_8f7096e24c31]
  supersedes: []
  derived_from: []
---

# Eyeriss 与行驻留数据流

Eyeriss 把卷积的一行乘加交给一个处理单元（PE）。PE 在本地寄存器中保留一行权重，让输入窗口沿像素行滑动。两个窗口重叠的像素可以留给下一次乘加，每个窗口的乘积先在本地求和。Chen、Emer 和 Sze 称这种映射为行驻留（row stationary）。[原论文 §V-A，图 5 的单 PE 滑窗](https://eems.mit.edu/wp-content/uploads/2016/04/eyeriss_isca_2016.pdf#page=6)

## 两个窗口，有几次交接？

取一行输入像素 [1,2,4]。这些像素就是本例的输入激活。权重为 [2,3]，步长为 1，无填充和偏置。两个输出分别是 1×2+2×3=8 和 2×2+4×3=16。同一个像素 2 在第一个窗口乘 3，在第二个窗口乘 2。每当一个权重或像素从共享缓冲送达一个 PE，计一次投递。广播给两个 PE 计两次。部分和只计跨 PE 传递的次数。三种安排各写出两个最终结果，写出另计。

![选择驻留对象，比较相同四次乘加送达 PE 的标量数。](@asset/eyeriss-row-reuse/steps.zh.html?instance=eyeriss-row-reuse)

| 驻留安排 | 权重投递（次） | 输入像素投递（次） | 跨 PE 的部分和（次） |
| --- | ---: | ---: | ---: |
| 行驻留 | 2 | 3 | 0 |
| 权重驻留 | 2 | 4 | 2 |
| 输出驻留 | 4 | 4 | 0 |

**行驻留。** 一个 PE 留住两个权重。第一窗读入像素 1、2，第二窗沿用 2、补入 4，在本地算完两个输出。

**权重驻留。** 左 PE 留住权重 2，右 PE 留住权重 3。输入像素 2 先送到右 PE 参与第一窗，再送到左 PE 参与第二窗，因此这个像素在输入栏计两次。权重 2 只装入左 PE 一次，计入权重栏。左 PE 把第一项乘积 1×2=2 和下一窗的第一项乘积 2×2=4 分别送到右 PE，右 PE 补上各窗的第二项。这两个数才计入跨 PE 的部分和栏。

**输出驻留。** 每个 PE 负责一个窗口并保留该输出的累加器。两个 PE 各接收两个权重和两个像素，各自完成求和。

## 行驻留怎样扩展到二维

把例子扩成二维。输入的三行为 I₀=[1,2]、I₁=[2,4]、I₂=[1,3]，滤波器的两行为 W₀=[2,3]、W₁=[1,1]。仍取步长 1，无填充和偏置，输出是一列两个数。每个逻辑 PE 用一个滤波器行与一个输入行做点积。PE(r,j) 中的 r 表示滤波器行，j 表示输出行，所需输入行为 Iᵣ₊ⱼ。[原论文 §V-B，图 6(a–c)](https://eems.mit.edu/wp-content/uploads/2016/04/eyeriss_isca_2016.pdf#page=7)

![二维行驻留映射。沿横向找共用权重的两个 PE，沿斜线找共用输入行 I₁ 的两个 PE，再沿列向上追踪两个输出。](@asset/eyeriss-row-reuse/array.zh.svg)

上排两个 PE 共享 W₀，下排两个 PE 共享 W₁。右上 PE(0,1) 和左下 PE(1,0) 都需要 I₁=[2,4]，却各自使用不同的滤波器行。沿左列，PE(1,0) 将 2×1+4×1=6 交给 PE(0,0)，与其本地的 1×2+2×3=8 合成输出 14。沿右列，下方的 4 与上方的 16 合成输出 20。横线和斜线标示复用同一行数据的接收者，向上箭头表示部分和的传递方向。

这个小图给出逻辑映射。评估实际吞吐或能耗还需知道物理 PE 数量、寄存器容量、各级存储的访问次数和单次访问能耗。原论文在相同面积和并行度约束下比较 AlexNet 的不同映射。[原论文 §VI–VII](https://eems.mit.edu/wp-content/uploads/2016/04/eyeriss_isca_2016.pdf#page=7)
