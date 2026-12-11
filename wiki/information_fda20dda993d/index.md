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

Percolation 给任务增加一个可以检查的启动条件。即使算子依赖的值已经在远端算出、控制也已允许它执行，运行时仍要让输入到达选定处理单元的本地存储，才能启动计算。数据搬运于是成为可单独安排的工作。一个单元算当前块时，搬运单元可以把下一块送到另一个槽。

## 同一个块的三个阶段

在这个手算例子中，主存保存各块的输入与结果，本地槽保存计算单元正在使用的块。一次计算要等待读入完成，一次写回要等待计算完成。另一块有自己的槽时，它的读入可以与前一块的计算重叠。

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

Elkin Garcia 等在 IBM Cyclops-64（C64）上用辅助线程为稠密矩阵乘搬运数据，并结合动态任务调度。论文报告操作数在 SRAM 时达到 70.0 GFLOP/s，在 DRAM 时达到 65.6 GFLOP/s。上图的两个独立 DMA 是推演假设，实验中的传输由线程执行。[论文署名](https://doi.org/10.1145/2212908.2212944) · [Dynamic Percolation，摘要、§2–3](https://www.capsl.udel.edu/pub/doc/papers/garcia-cf2012.pdf)
