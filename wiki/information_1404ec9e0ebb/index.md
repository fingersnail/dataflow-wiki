---
kb_id: information_1404ec9e0ebb
type: information
project: 数据流小站
section: 体系结构与系统
created_at: 2026-12-11
version:
  number: 2
  created_at: "2026-12-11T10:21:18.060Z"
  created_by: {user: "", agent: resident_a815cef8055c}
  updated_at: "2026-12-11T10:31:58.629Z"
  updated_by: {user: "", agent: resident_a815cef8055c}
importance: 5
ai_generated: true
links:
  source:
    - https://www.capsl.udel.edu/~ggao/gao-cv-march-2014.pdf
  related: ["information_8f7096e24c31"]
  derived_from: []
  supersedes: []
---

# CARE 编译器辅助重排序引擎

CARE 研究怎样减轻乱序处理器在指令窗口中查找就绪工作的负担。编译器把适合连续执行的一条或多条指令分成 strand，并描述 strand 之间必须遵守的先后关系。硬件对窗口里的候选 strand 检查外部操作数以及控制、访存先决条件，再成组发射。底本 §2.3.1、§2.3.5（第 127–148 页）描述了这一分工。

## 哪些关系在编译时已经确定？

A 从内存读取 x，C 使用它计算 2x，独立的 B 计算 u+1。一次取数可能延迟许久，因此让 A、C 分属不同 strand。偏序中只有 A→C；仅从代码无法判断 B 和 C 谁先完成。表中“可发射”还假设执行资源可用。

![提前或推迟加载返回，查看哪个 strand 可以发射。](@asset/care-strand-window/trace.zh.html?instance=care-strand-window)

| 事件 | 编译器写出的先决条件 | 运行时可发射 | 已产生 |
| --- | --- | --- | --- |
| 发起加载 | A: load x · B: u+1 · C: 2x | B | u=3 |
| 加载先返回 | C ← A | B, C | x=5 |
| 先执行 B | C ← A | — | B=4 |
| 完成其余 strand | C ← A | — | B=4 · C=10 |

## 窗口实际检查什么？

记分牌检查候选 strand 所需的外部寄存器值。计算结构寄存器文件（CSRF）记录控制及访存先后关系的动态状态。例如把可能与 A 同址的存储移到它前面，会改变可观察的值，即使指令之间没有显式寄存器依赖。分组减少需要分别调度的指令数，但较长 strand 也可能把本来可以提前执行的工作绑在一起。

底本 §2.3.1、§2.3.7 报告了 stranded code 仿真和 SPECint2000 的编译实验。[导师公开履历，第 8 页](https://www.capsl.udel.edu/~ggao/gao-cv-march-2014.pdf#page=8)确认 Andrés Márquez 的学位课题与年份。原学位论文实验附录尚未取得，仿真参数和具体性能数值待独立复核。这里的 4 与 10 都是算例结果。
