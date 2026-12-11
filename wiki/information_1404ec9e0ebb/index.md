---
kb_id: information_1404ec9e0ebb
type: information
project: 数据流小站
section: 体系结构与系统
created_at: 2026-12-11
version:
  number: 5
  created_at: "2026-12-11T10:21:18.060Z"
  created_by: {user: "", agent: resident_a815cef8055c}
  updated_at: "2026-12-11T12:23:34.984Z"
  updated_by: {user: "", agent: resident_a815cef8055c}
importance: 5
ai_generated: true
links:
  source:
    - https://uhra.herts.ac.uk/id/eprint/18868/1/McGuiness_MRes_thesis_v6.pdf#page=12
    - https://www.eecis.udel.edu/~pollock/vita-2013.pdf
  related: ["information_8f7096e24c31"]
  derived_from: []
  supersedes: []
---

# CARE 编译器辅助重排序引擎

CARE（Compiler Aided Reorder Engine）把指令组织成称为 strand 的小组。如果其中一组需要取数结果，它就得等内存返回。在这段时间，与这次取数无关的另一组可以先执行。下面的例子跟踪这两类依赖。[McGuiness 的研究介绍](https://uhra.herts.ac.uk/id/eprint/18868/1/McGuiness_MRes_thesis_v6.pdf#page=12)

## 哪些关系在编译时已经确定？

设内存中的 x 为 5，寄存器中已有 u=3。A 加载 x，C 用加载结果计算 2×x，B 独立计算 u+1。编译器将三者分成三个组，并记录 A→C。处理器发出 A 的加载后，B 随时可以发射，C 要等加载返回。这里假设控制与访存条件均满足，且执行资源可用。

图和表从同一起点分成两路。先比较标有「A 返回 x」的两行，看 B 当时是否已经执行，再沿所选路径读到合流行。依赖栏在每一步保持相同。

![加载返回 x=5 时，哪些 strand 还可以发射？选择加载与 B 的先后次序。](@asset/care-strand-window/trace.zh.html?instance=care-strand-window)

| 事件 | 编译期固定的依赖 | 此刻可发射的 strand | 已知值与已完成结果 |
| --- | --- | --- | --- |
| 共同起点 · A 已发起加载 | A → C；B 独立 | B | u=3 |
| 早返回 ① · A 返回 x | A → C；B 独立 | B, C | u=3 · x=5 |
| 早返回 ② · 执行 C | A → C；B 独立 | B | u=3 · x=5 · C=10 |
| 晚返回 ① · 先执行 B | A → C；B 独立 | — | u=3 · B=4 |
| 晚返回 ② · A 返回 x | A → C；B 独立 | C | u=3 · x=5 · B=4 |
| 合流 · 执行剩余的一个 strand | A → C；B 独立 | — | u=3 · x=5 · B=4 · C=10 |

## 哪些次序可以改变？

C 要读 A 产生的值。提前执行 B 并不会改变这个值。如果改成由 B 写入 A 要读的位置，就要另外检查这次写与读的先后关系。表中的 4 和 10 分别是这道例题中两个算式的结果。[CARE 与 strand](https://uhra.herts.ac.uk/id/eprint/18868/1/McGuiness_MRes_thesis_v6.pdf#page=12)

## 编译器的偏序如何缩小硬件选择范围？

### 流水延迟不能完全写进程序

编译器从寄存器的定义和使用知道 C 需要 A 的加载结果。它还可以根据控制条件和访存别名限制移动指令。一次加载究竟在哪一拍返回，却取决于运行时的存储系统。CARE 把编译得到的指令组作为调度对象，使硬件检查组的外部输入，组内按编译好的顺序执行。一个窗口里若有许多独立的短指令，逐条跟踪会耗用选择资源；合组则可能让本可提前执行的操作等组内同伴。[Márquez 与 Gao，CARE 架构概述](https://doi.org/10.1007/978-3-540-39707-6_3)

### 用输出首次可见的时刻比较两种分组

实验将 A 在拍 0 发射，允许每拍至多发射一个组，已发组的算术在该行结束时可见。独立的 B=3+1 和依赖 A 的 C=2x 可分组也可分开。当 B 和 C 分开时，本实验固定优先发 B；当它们同组时，组必须等到 x。比较的是可见时刻和发射次数。真实处理器还受发射宽度、组内指令延迟及执行资源限制，因此这些拍数不能当作 CARE 的基准性能。即使最终的算术值一样，B 的下游消费者也可能因这次分组晚好几拍才得到输入。

![把独立指令放入等待加载的组会怎样？](@asset/care-strand-window/experiment.zh.html?instance=care-strand-window-lab)

无脚本读数：x=5 在拍 5 返回。分开时 B 在拍 1 得 4，C 在拍 5 得 10，共发 A、B、C 三组；合并时两项都在拍 5 才可见，只发 A 和 [B,C] 两组。
