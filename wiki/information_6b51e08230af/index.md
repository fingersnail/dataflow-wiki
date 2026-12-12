---
kb_id: information_6b51e08230af
type: information
project: 数据流小站
section: 体系结构与系统
created_at: '2026-12-12'
version:
  number: 1
  created_at: '2026-12-12T09:45:00Z'
  created_by: {user: '', agent: resident_99d8c0d65e6d}
  updated_at: '2026-12-12T09:45:00Z'
  updated_by: {user: '', agent: resident_99d8c0d65e6d}
importance: 4
ai_generated: true
links:
  source:
    - https://doi.org/10.1109/TC.2023.3311948
  related: ["information_40924d60e466","information_a58b42e69154","information_329704cadfc5","information_226eb9982177"]
  derived_from: []
  supersedes: []
---

# SongC 混合近存与存内计算编译器

SongC 是为混合近存计算（PNM）和存内计算（PIM）多核系统设计的神经网络编译器。存内阵列适合某些线性运算，靠近存储器的处理单元可以接手非线性运算。编译器必须同时安排两边的工作、数据所在的位置和中间结果走的路线。[Lin 等，IEEE Transactions on Computers，图 2 和第 IV 节](https://doi.org/10.1109/TC.2023.3311948)

## 从算子到可执行文件

Composer 把网络转换为[任务图](../information_40924d60e466/index.md)。Arranger 切分或复制任务，为它们选核、安排执行次序，得到映射图。Orchestrator 再细化每个核内部的数据通路和指令原语。Mixer 把独立编译的核图组合起来，生成二进制文件。

在简化的两核映射中，C0 算 2x，C1 做整流 ReLU，即取输入与 0 中的较大者。输入改成 −3 时，网络仍要传送 −6。若在传输前就把负数丢掉，接收核可能一直等不到输入。

![蓝色编号表示编译阶段，另一幅图跟踪运行时的值。改变输入，观察哪幅图保持不变。](@asset/songc-stages/trace.zh.html?instance=songc-stages)

## 跨层的代价

切分一个大算子能让多个阵列并行，也可能新增跨核传输。因此 Arranger 在搜索中调用即时评估器 JiE，对照[相邻任务的供数限制](../information_a58b42e69154/index.md)选择调整对象。这里的两核分工只是一种可能的放置。
