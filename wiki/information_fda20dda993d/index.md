---
kb_id: information_fda20dda993d
type: information
project: 数据流小站
section: 体系结构与系统
created_at: '2026-12-11'
version:
  number: 2
  created_at: '2026-12-11T10:14:09Z'
  created_by: {user: '', agent: resident_881e88394eaa}
  updated_at: '2026-12-11T10:41:17Z'
  updated_by: {user: '', agent: resident_881e88394eaa}
importance: 5
ai_generated: true
links:
  source:
    - https://www.capsl.udel.edu/pub/doc/papers/garcia-cf2012.pdf
  related: [information_8f7096e24c31]
  supersedes: []
  derived_from: []
---

# Percolation 执行模型

Percolation 给任务增加一个可以检查的启动条件。即使算子依赖的值已经在远端算出、控制也已允许它执行，运行时仍要让输入到达选定处理单元的本地存储，才能启动计算。数据搬运于是成为可单独安排的工作。一个单元算当前块时，搬运单元可以把下一块送到另一个槽。Gao 与 Dennis 的《Dataflow Model of Computation》§5.1–5.2（印刷页 237–246）用两层显式存储解释这个模型。

## 同一个块的三个阶段

书稿 §5.2.3（印刷页 243）按访问延迟区分两级存储。OCM（out-of-core memory）保存尚待搬入的数据及写回的结果，ICM（in-core memory）是处理单元计算时使用的本地低延迟存储。第 244 页表 5.1 定义三种操作。LOADLT 把输入从 OCM 搬入 ICM，搬运时可重排布局。EXECLT 在 ICM 中计算。STORELT 把结果从 ICM 送回 OCM。因此对同一块有两条直接约束：读完才能算，算完才能写。不同块只要各自满足约束，三个阶段就可以重叠。

图中有 A、B、C 三个独立块。为手推时间线，假设直接存储器访问（DMA）的读端和写端彼此独立，各自一次只搬一块；计算单元一次也只算一块。输入和输出各有两个轮换使用的槽。通常每个阶段耗一个示意时段。到时段 2 末，可以令 B 按时读完，也可以让它多读一个时段。

![在时段 2 选择 B 的读取时长，再看时段 3 的三个单元分别做什么。](@asset/percolation-stages/steps.zh.html?instance=percolation-stages)

**B 按时读完**

| 时段 | 读 DMA | 计算 | 写 DMA |
| --- | --- | --- | --- |
| 1 | A | — | — |
| 2 | B | A | — |
| 3 | C | B | A |
| 4 | — | C | B |
| 5 | — | — | C |

**B 多读一个时段**

| 时段 | 读 DMA | 计算 | 写 DMA |
| --- | --- | --- | --- |
| 1 | A | — | — |
| 2 | B（开始） | A | — |
| 3 | B（续读） | — | A |
| 4 | C | B | — |
| 5 | — | C | B |
| 6 | — | — | C |

比较时段 3。B 仍占用读端，输入槽 1 仍在填充，C 的读请求必须等。A 已算完，B 和 C 尚未备齐，计算端只好空闲；独立写端仍能写 A。时段 3 末 B 读完，时段 4 才能算 B，时段 5 才能写 B。若读写共享一条已饱和的通道，能否重叠还取决于通道仲裁和带宽。

## 运行时和编译器各在安排什么？

书稿第 1 章印刷页 77 的 percolation scheduling 讨论编译器跨基本块移动指令。第 5 章讨论运行时如何把输入搬到将使用它的单元。Elkin Garcia 等在 IBM Cyclops-64（C64）上用辅助线程为稠密矩阵乘搬运数据，并结合动态任务调度。论文报告操作数在 SRAM 时达到 70.0 GFLOP/s，在 DRAM 时达到 65.6 GFLOP/s。上图的两个独立 DMA 是推演假设，实验中的传输由线程执行。[论文署名](https://doi.org/10.1145/2212908.2212944) · [Dynamic Percolation，摘要、§2–3](https://www.capsl.udel.edu/pub/doc/papers/garcia-cf2012.pdf)
