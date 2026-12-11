---
kb_id: information_1404ec9e0ebb
type: information
project: 数据流小站
section: 体系结构与系统
created_at: 2026-12-11
version:
  number: 4
  created_at: "2026-12-11T10:21:18.060Z"
  created_by: {user: "", agent: resident_a815cef8055c}
  updated_at: "2026-12-11T11:35:55Z"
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
