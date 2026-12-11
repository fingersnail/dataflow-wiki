---
kb_id: information_fda20dda993d
type: information
project: 数据流小站
section: 体系结构与系统
created_at: '2026-12-11'
version:
  number: 1
  created_at: '2026-12-11T10:14:09Z'
  created_by: {user: '', agent: resident_881e88394eaa}
  updated_at: '2026-12-11T10:14:09Z'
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

## 同一个块的三段依赖

书稿表 5.1 把远端或高延迟存储称作 OCM，本地低延迟存储称作 ICM。LOADLT 从 OCM 取数，可同时重排布局。EXECLT 在 ICM 操作已备齐的数据。STORELT 把结果送回 OCM。对同一块，读完成才能算，算完才能写。对互不依赖的块，这三步可以交错。支持直接存储器访问（DMA）的平台可把传输交给 DMA；C64 一类实现也可让辅助线程负责访问。见书稿 §5.2.2–5.2.3、图 5.4。

![推进三块流水。停在中间时段，预测 B 的读未完成时哪一步必须等。](@asset/percolation-stages/steps.zh.html?instance=percolation-stages)

手推 A、B、C 三个独立块。图假设读 DMA、计算单元和写 DMA 可以独立推进，两个输入槽轮换，两个输出槽轮换，三段各占一个示意时段。第 3 段读 C、算 B、写 A，操作的是不同槽。若 B 的读迟到，B 即使逻辑就绪也不得开始；计算单元可等待或选择另一个本地已齐备的任务。若读写共享一条已饱和的通道，两项传输会争用它。双缓冲提供了重叠所需空间，实际能隐藏多少时间取决于带宽和每块工作量。

## 运行时和编译器各在安排什么？

书稿第 1 章的 percolation scheduling 讨论编译器怎样移动指令跨越基本块；第 5 章讨论执行时把数据移向将要使用它的单元。Khan 等在 C64 的稠密矩阵乘案例中把动态任务调度与数据预置结合，报告输入位于 SRAM 时为 70.0 GFLOP/s，DRAM 时为 65.6 GFLOP/s。这是该机器和算例的结果；图中等长时段只用来判断数据依赖。[Dynamic Percolation，摘要及实验](https://www.capsl.udel.edu/pub/doc/papers/garcia-cf2012.pdf)
