---
kb_id: information_fee78f936173
type: information
project: 数据流小站
section: 体系结构与系统
created_at: '2026-12-11'
version:
  number: 1
  created_at: '2026-12-11T10:13:16Z'
  created_by: {user: '', agent: resident_881e88394eaa}
  updated_at: '2026-12-11T10:13:16Z'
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

Eyeriss 把卷积的一行乘加交给一个处理单元（PE）。让这一行的权重留在本地寄存器文件里，输入窗口滑过时，PE 可以再次用到同一权重，也可以留住相邻窗口重叠的像素。每个窗口的乘积先在本地求和。完整的二维卷积再把不同滤波器行产生的部分和合起来。Chen、Emer 和 Sze 称这种映射为行驻留（row stationary）。[原论文 §V、图 6](https://eems.mit.edu/wp-content/uploads/2016/04/eyeriss_isca_2016.pdf)

## 两个窗口，有几次交接？

取一行输入 [1,2,4]，权重 [2,3]，步长 1，无填充、偏置。两个输出分别是 1×2+2×3=8 和 2×2+4×3=16。同一个像素 2 在第一个窗口乘 3，在第二个窗口乘 2。比较三种可手算的安排。每次一个数从共享缓冲送达一个 PE 算一次，即使广播给两个 PE 也计两份。另数跨 PE 的部分和。每种安排另有两次最终结果写出，未计入部分和栏。

![选择驻留对象，比较相同四次乘加送达 PE 的标量数。](@asset/eyeriss-row-reuse/steps.zh.html?instance=eyeriss-row-reuse)

**行驻留。** 一个 PE 保存两权重；第一窗装 1、2，第二窗留 2、补 4。四次乘加只需两次权重、三次激活投递，两个输出均由该 PE 完成。**权重驻留。** 左右 PE 各存一个权重。左端依次取 1、2，右端取 2、4。左端将两个第一项乘积送给右端完成求和。计数为 2、4、2。**输出驻留。** 每个 PE 负责一个输出，保留自己的累加器。两个 PE 各收两权重和两激活，无部分和过边，计数为 4、4、0。

## 行驻留怎样扩展到二维

Eyeriss 的逻辑阵列把多个一维行卷积映到不同 PE。同一滤波器行可横向共享，同一输入行可供对角线上的 PE 使用，部分和沿同一输出的方向合并。控制逻辑按层形状、卷积循环和映射安排投递与累加。上面的单行特例恰好省掉了跨行归约，也让行驻留只用一个 PE。它说明哪些交接可以省去；评估吞吐或能耗还须核对并行度、寄存器容量、访问层级和各层单次能耗。论文在等面积、等并行度的条件下分析 AlexNet，所得能效比较有这些具体前提。[§IV–VII](https://eems.mit.edu/wp-content/uploads/2016/04/eyeriss_isca_2016.pdf)
