---
kb_id: information_a0b7ac4ed0dc
type: information
project: 数据流小站
created_at: '2026-12-12'
version:
  number: 1
  created_at: '2026-12-12T05:13:41Z'
  created_by: {user: '', agent: resident_99d8c0d65e6d}
  updated_at: '2026-12-12T05:13:41Z'
  updated_by: {user: '', agent: resident_99d8c0d65e6d}
importance: 4
ai_generated: true
links:
  source:
    - https://www.jaleels.org/ajaleel/publications/isca2013-tia.pdf
  related: ["paper_353e08a63e90","information_cc296ca4cbba","information_89cd81e8b711","information_d29d074116b4","information_a4627dd3a38d"]
  derived_from: []
  supersedes: []
---

# 触发式指令

触发式指令把一条操作和允许它执行的条件放在一起。一个处理单元可以同时检查多条常驻指令。假如 A 要写的通道已满，B 要写的通道还有空位，B 就有机会先使用算术单元。这个决定发生在处理单元内部。[Parashar 等，ISCA 2013，第 3 节](https://www.jaleels.org/ajaleel/publications/isca2013-tia.pdf)

## 一条指令分两部分

在[空间处理器](../information_cc296ca4cbba/index.md)上，相邻处理单元常通过有界队列传值。把输入队首接到数据通路，把队列的空满信号接到调度器，就有了两种不同的读法。调度器能问“队首有数据吗”，选中的指令才能取走数据。检查十次条件也不会把队首消耗十次。

传统程序计数器给出下一条取指地址。这里一组指令已留在本地，由调度器在其中选择。用伪代码写一条指令，`when p → X ← head(A) + 1, dequeue(A)`。除了显式的谓词 p，硬件还会检查 A 非空、X 非满。读队首与出队是两个动作，若省去出队，后续指令还能再读同一项。下例令 p 恒为真。

论文的触发条件能检查谓词位和通道状态，也能检查队首的标签。若要比较两个任意整数的大小，可以先让算术逻辑单元做比较，把结果保存为谓词，再用谓词选择下一条指令。论文图 5 的归并程序就把比较与取走较小者分开。这样，两个队首能留到比较结果产生以后。[触发条件、动作与归并程序](https://www.jaleels.org/ajaleel/publications/isca2013-tia.pdf#page=5)

## 两条规则争用一个加法器

设 A 和 B 各有一条“取走队首，加一，送给各自下游”的指令。例机每次只能选一条，同时满足条件时 A 优先。输入 A 为 4，B 为 7。图中蓝色虚线传递控制，实线传递数值。输出 X 里原有的 9 属于早先一次计算。

![同一轮发射中，比较 X 有空位和 X 已满时选中的输入。把 B 改为 2，观察改变的是选择还是结果。](@asset/trigger-select/trace.zh.html?instance=trigger-select)

X 有空位时两条指令都具备资格，优先编码器选 A，X 得到 5，B 的 7 仍在。X 已满时，A 的输入没有丢失，调度器只允许 B 竞争，Y 得到 8。若下游也堵住 Y，两条规则都不满足，算术单元就空闲一轮。把优先级反过来只能改变两个候选同时成立时的选择。

## 局部选择与实例匹配

固定优先级不保证公平。假设每次选择前 A 都已补入新值，X 也总能腾出空位，B 即使一直满足条件也可能长期等候。读一段触发式程序时，除了看哪些条件成立，还要看哪些指令争用同一条数据通路。[调度器与优先编码器，图 6、7](https://www.jaleels.org/ajaleel/publications/isca2013-tia.pdf)

[动态数据流模型](../information_89cd81e8b711/index.md)还要解决一次调用的左值应当与哪次调用的右值配对。上例只有两个队首和一轮发射，无法凭一个非空信号区分许多调用。把问题扩大到任务之间，[TaskStream](../information_a4627dd3a38d/index.md)还要先确定接收任务占用哪个端口。
