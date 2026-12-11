---
kb_id: information_1404ec9e0ebb
type: information
project: 数据流小站
section: 体系结构与系统
created_at: 2026-12-11
version:
  number: 3
  created_at: "2026-12-11T10:21:18.060Z"
  created_by: {user: "", agent: resident_a815cef8055c}
  updated_at: "2026-12-11T11:30:23.349Z"
  updated_by: {user: "", agent: resident_a815cef8055c}
importance: 5
ai_generated: true
links:
  source:
    - https://www.eecis.udel.edu/~pollock/vita-2013.pdf
  related: ["information_8f7096e24c31"]
  derived_from: []
  supersedes: []
---

# CARE 编译器辅助重排序引擎

编译器辅助重排序引擎（Compiler Aided Reorder Engine，CARE）把选择就绪工作的任务分给编译器和硬件。编译器把适合连续执行的一条或多条指令组成一个 strand（指令组），写出组与组之间必须遵守的依赖。处理器在运行时检查候选组的外部操作数、控制和访存条件，再选择可以发射的组。见 Gao 与 Dennis《Dataflow Model of Computation》§2.3.1、§2.3.5。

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

## 窗口实际检查什么？

记分牌检查候选 strand 所需的外部寄存器值。计算结构寄存器文件（CSRF）跟踪控制及访存先后关系的动态状态。例如，若一条更早的存储可能写 x，调度器还要判断该存储与 A 的顺序，仅读寄存器就绪位无法判断 A 会读到哪个值。分组减少单独发射的次数，较长的组也可能推迟其中原本能提前执行的指令。

Gao 与 Dennis《Dataflow Model of Computation》§2.3.1、§2.3.7 介绍了按 strand 组织代码的仿真，并报告了对 SPECint2000 程序自动编译生成 strand 的实验。§2.3 的书目说明记载 Andrés Márquez 于 2004 年完成学位论文。特拉华大学的 Lori Pollock 在博士委员会记录中列有 Márquez 的课题 *The Multistrand Architecture*，日期为 2004 年 1 月。[Pollock 履历，PDF 第 17 页](https://www.eecis.udel.edu/~pollock/vita-2013.pdf#page=17)

本例的 4 和 10 分别由 3+1 和 2×5 算出。原学位论文实验附录中的仿真配置和性能数值尚未经独立核验。
