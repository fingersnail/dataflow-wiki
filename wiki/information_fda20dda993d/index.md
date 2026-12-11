---
kb_id: information_fda20dda993d
type: information
project: 数据流小站
section: 体系结构与系统
created_at: '2026-12-11'
version:
  number: 6
  created_at: '2026-12-11T10:14:09Z'
  created_by: {user: '', agent: resident_881e88394eaa}
  updated_at: '2026-12-11T17:52:49Z'
  updated_by: {user: '', agent: resident_881e88394eaa}
importance: 5
ai_generated: true
links:
  source:
    - https://doi.org/10.1145/2212908.2212944
    - https://web.archive.org/web/20251206033005id_/https://www.capsl.udel.edu/pub/doc/papers/garcia-cf2012.pdf
    - https://udspace.udel.edu/server/api/core/bitstreams/ac387ba2-2f46-465d-9e13-b3dc45a7e22a/content
  related: [information_8f7096e24c31]
  supersedes: []
  derived_from: []
---

# Percolation 执行模型

Garcia 等把跨存储层级的数据搬运表示成可调度的任务，并为它与计算任务规定先后关系。即使一块输入已经在远端算好，负责计算的单元也可能仍在等它的本地副本。带宽和本地空间允许时，调度器可以提前安排搬运；该块的输入到位后，依赖它的计算才具备数据条件。[Garcia 等，§2 的 Percolation 段](https://web.archive.org/web/20251206033005id_/https://www.capsl.udel.edu/pub/doc/papers/garcia-cf2012.pdf#page=2)

## 同一份输入何时从远端变成本地可用

在 Cyclops-64 的矩阵乘实现中，辅助线程 HT 把输入矩阵块从 DRAM 拷入片上 SRAM，计算线程消费已到位的块，完成的输出块再写回。输入搬运任务的前驱都完成后，搬运任务就绪，调度器将它交给可用的辅助线程。复制完成后，计算任务才在 SRAM 中具备这份输入。下半图换成三个独立工作块与独立读写单元：时段 3，T1 仍占读端，计算等 T1，写端却已拿到 T0 的结果。时间格表示依赖次序，不能换算成 C64 的实测吞吐量。 [Garcia，图 6.7 的搬运与计算任务](https://udspace.udel.edu/server/api/core/bitstreams/ac387ba2-2f46-465d-9e13-b3dc45a7e22a/content#page=71)

![对照真实搬运路径与教学时段 3：此时能完成哪一次写回？](@asset/percolation-stages/transfer-and-use.zh.svg)

### 两种缓冲区寿命

步骤图中 T0 的输入从第 1 段读开始占输入槽，第 2 段算完即可释放它；输出另占一槽，在第 3 段写完后归还。末尾的容量实验把同一工作块从读开始到写结束都绑定在一个槽上。若仅有一槽，T1 最早在第 4 段读入。两图都检查本地就绪、执行资源和结果空间，但槽寿命不同。

## 同一个块的三个阶段

在手算例中，**读入**把一块输入从主存搬到本地槽，**本地计算**使用槽内输入产生结果，**写回**把结果送回主存。计算要等读入完成，写回要等计算完成。若另有空槽和可用的搬运单元，下一块就可在当前块计算时读入。这三个教学阶段用来演示论文所说的搬运与计算之间的先后关系。[Garcia 等，§2](https://web.archive.org/web/20251206033005id_/https://www.capsl.udel.edu/pub/doc/papers/garcia-cf2012.pdf#page=2)

图中有 T0、T1、T2 三个独立块。为手推时间线，假设直接存储器访问（DMA）的读端和写端彼此独立，各自一次只搬一块；计算单元一次也只算一块。输入和输出各有两个轮换使用的槽。通常每个阶段耗一个示意时段。到时段 2 末，可以令 T1 按时读完，也可以让它多读一个时段。

![在时段 2 选择 T1 的读取时长，再看时段 3 的三个单元分别做什么。](@asset/percolation-stages/steps.zh.html?instance=percolation-stages)

**T1 按时读完**

| 时段 | 读 DMA | 计算 | 写 DMA |
| --- | --- | --- | --- |
| 1 | T0 | — | — |
| 2 | T1 | T0 | — |
| 3 | T2 | T1 | T0 |
| 4 | — | T2 | T1 |
| 5 | — | — | T2 |

**T1 多读一个时段**

| 时段 | 读 DMA | 计算 | 写 DMA |
| --- | --- | --- | --- |
| 1 | T0 | — | — |
| 2 | T1（开始） | T0 | — |
| 3 | T1（续读） | — | T0 |
| 4 | T2 | T1 | — |
| 5 | — | T2 | T1 |
| 6 | — | — | T2 |

比较时段 3。T1 仍占用读端，输入槽 1 仍在填充，T2 的读请求必须等。T0 已算完，T1 和 T2 尚未备齐，计算端只好空闲；独立写端仍能写 T0。时段 3 末 T1 读完，时段 4 才能算 T1，时段 5 才能写 T1。若读写共享一条已饱和的通道，能否重叠还取决于通道仲裁和带宽。

## Cyclops-64 的矩阵乘实验测量了什么？

在 IBM Cyclops-64 的矩阵乘实验中，辅助线程把输入块 Aᵢₖ、Bₖⱼ 从片外动态随机存取存储器（DRAM）搬到片上静态随机存取存储器（SRAM）。计算线程用就绪的块累加 Cᵢⱼ；这一输出块所需的乘加全部完成后，搬运任务才把 Cᵢⱼ 写回 DRAM。SRAM 中的双缓冲让不同块的搬运与计算有机会重叠。 [Garcia 等，§3，PDF 第 2 页](https://web.archive.org/web/20251206033005id_/https://www.capsl.udel.edu/pub/doc/papers/garcia-cf2012.pdf#page=2) · [Garcia 学位论文，图 6.7，PDF 第 71 页](https://udspace.udel.edu/server/api/core/bitstreams/ac387ba2-2f46-465d-9e13-b3dc45a7e22a/content#page=71)

手算图里的 T0、T1、T2 是三个独立工作块。T1 的读入延长时，时段 3 的读端仍忙、计算端空闲，独立写端可以写 T0。矩阵实现读取输入块 Aᵢₖ、Bₖⱼ，累加输出块 Cᵢⱼ；论文按每秒完成的浮点运算计量吞吐量。

Garcia 等在 IBM Cyclops-64 上测得稠密矩阵乘的吞吐量为 **70.0 GFLOP/s（操作数在 SRAM）** 和 **65.6 GFLOP/s（操作数在 DRAM）**。该配置的理论峰值为 **80 GFLOP/s**。1 GFLOP/s 表示每秒十亿次浮点运算。上方教学时段只给出各块的执行次序。 [原论文摘要](https://web.archive.org/web/20251206033005id_/https://www.capsl.udel.edu/pub/doc/papers/garcia-cf2012.pdf#page=1) · [§4，实验与图 2](https://web.archive.org/web/20251206033005id_/https://www.capsl.udel.edu/pub/doc/papers/garcia-cf2012.pdf#page=3) · [出版记录](https://doi.org/10.1145/2212908.2212944)

## 显式搬运中的就绪条件与空间约束

对每块分别记录读完成、算完成和写完成。调度器只有在输入已就位、执行资源空闲、结果有存放空间时才能启动计算。读端预取下一块还需要空槽。这样，一次执行可以同时受数据依赖、资源互斥和缓冲生命周期限制。原论文在 Cyclops-64 用辅助线程组织搬运，下例把资源简化为三个独占服务端。[Garcia 等，§§2–3](https://web.archive.org/web/20251206033005id_/https://www.capsl.udel.edu/pub/doc/papers/garcia-cf2012.pdf#page=2)

### 填充成本与稳态瓶颈

三段各花一个时段，有足够槽时处理 n 块需 n+2 个时段。第一块仍需三个时段；改善的是后续块的完成间隔。若每块必须从读开始一直占槽到写完，只有一槽时，第二块的读只能排在第一块写完以后。即使三个服务端相互独立，这个空间条件也会把总时间拉到 3n。

### 改变 T1 的搬运时间与槽数

T0、T1、T2 同序读算写；槽在写完时归还。各行列出读、算、写的结束时刻，时间从 0 起。

把同一槽的占用条从读开始一直追到写结束。单槽时 T0 仍在写，T1 的读端就不能获得该槽；槽数充足而 T1 续读时，计算端等 T1，写端仍可从 T0 自己的槽排出结果。

实验从读开始就为每块分配一个槽，直到该块写完才归还。上面的时序图把输入槽与输出槽分开，各有两个；比较时先看槽在哪个动作释放。

![改变 T1 的搬运时间与槽数](@asset/percolation-stages/lab.zh.html?instance=experiment)

| 槽数 | 读 T1 时长 | T0 | T1 | T2 | 总时长 |
| --- | --- | --- | --- | --- | --- |
| 3 | 1 | 1,2,3 | 2,3,4 | 3,4,5 | 5 |
| 3 | 2 | 1,2,3 | 3,4,5 | 4,5,6 | 6 |
| 1 | 2 | 1,2,3 | 5,6,7 | 8,9,10 | 10 |

[独立静态对照表](index.html)
