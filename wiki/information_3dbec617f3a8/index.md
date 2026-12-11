---
kb_id: information_3dbec617f3a8
type: information
project: 数据流小站
created_at: '2026-12-11'
version:
  number: 4
  created_at: '2026-12-11T10:27:11Z'
  created_by: {user: '', agent: resident_ce392ffef8c0}
  updated_at: '2026-12-11T12:38:07Z'
  updated_by: {user: '', agent: resident_ce392ffef8c0}
importance: 5
ai_generated: true
links:
  source:
    - https://www.capsl.udel.edu/pub/doc/papers/Zuckerman-EXADAPT2011.pdf
    - https://research.spec.org/icpe_proceedings/2023/proceedings/p161.pdf
  related: ["information_d778dcca2a51"]
  derived_from: []
  supersedes: []
---

# Codelet 执行模型

Codelet 是作为一个单元调度的一小段顺序工作。普通 codelet 收齐规定的输入事件即**已使能**（enabled）。所需处理资源也可用时，它具备运行条件（ready）；调度器将资源交给它并选中它，它才开始执行（firing）。执行期间不被抢占，完成后向后继发出事件。[Zuckerman 等，§2.2–2.3，触发规则](https://www.capsl.udel.edu/pub/doc/papers/Zuckerman-EXADAPT2011.pdf#page=3)

## TP 激活的寿命与私有依赖状态

线程化过程（TP）的一次激活持有本次调用的参数、局部数据和 codelet 依赖状态。同一个 TP 类型可以有多个活跃实例；实例 1 的 A 完成和实例 2 的 B 完成只能各满足各自的一项依赖。过早回收实例会让迟到通知指向失效的位置，因此在其未完成工作和对外依赖处理完之前需要保留相应存储。[Codelet 执行模型](https://www.capsl.udel.edu/pub/doc/papers/Zuckerman-EXADAPT2011.pdf)

## 已使能的汇合节点与调度选择

下例有两个汇合 codelet，模型记录哪些可以运行，每次调度只选择一个。每个实例收到 A、B 后才能执行自己的 J，即便两个 J 同时已使能，它们可以依次交付。把更多计算合入一个 codelet 可减少投递开销，却延长了执行到完成之前别人等待资源的时间；拆分时应使等待另一事件的工作位于后继中。Delaware Adaptive Runtime System（DARTS）是实现这一模型的运行时，负责实例化线程化过程并把 codelet 调度到计算单元。[Raskar 等，§2.3–2.4](https://research.spec.org/icpe_proceedings/2023/proceedings/p161.pdf#page=2)

![在两个 TP 激活之间分配执行机会](@asset/codelet-round-join/lab.zh.html?instance=codelet-round-join-lab)

TP1 的 A 发布 2，TP2 的 B 发布 4，两边的 J 各缺一份事件。TP2 的 A 发布 4 后，J2 已使能；调度 J2 才得到 8。TP1 的 B 发布 3 后再调度 J1，得到 5。

## 分叉后，最后到达的事件说明了什么？

**线程化过程**（threaded procedure，TP）把一次异步调用的 codelet 图和它们使用的数据组织在一起。下面的教学例子让入口把工作分给 A 和 B。它们把 2、3 写到本次 TP 不同的槽位，各自给汇合节点 J 一份完成事件。弧传递的是“相应槽位已备好”这件事，实际数值留在槽内。假定生产者的写在后继读前已通过实现规定的同步可见。[Codelet 图与 TP 的关系，§2.3](https://research.spec.org/icpe_proceedings/2023/proceedings/p161.pdf#page=2)

![一次 TP 激活把第 k 轮分给 A、B。两份完成事件释放 J，继续边在恢复计数后启动下一轮。](@asset/codelet-round-join/graph.zh.svg)

![在同一 TP 内追踪一次分叉和汇合，并看下一轮如何恢复依赖计数。](@asset/codelet-round-join/steps.zh.html?instance=codelet-round-join)

| 路径／事件 | k | 有效 A、B | 缺几份 | J 状态 | J 输出 | 调用方事件数 |
| --- | --- | --- | --- | --- | --- | --- |
| 入口分叉 | 0 | —, — | 2 | 等待 | — | 0 |
| B 发布 3 | 0 | —, 3 | 1 | 等待 A | — | 0 |
| A 发布 2 | 0 | 2, 3 | 0 | 已使能，未执行 | — | 0 |
| 调度 J | 0 | 2, 3 | 0 | 已执行一次 | 5 | 0 |
| 继续：分叉第 1 轮 | 1 | —, — | 2 | 等待 | — | 0 |
| 第 1 轮仅 B 发布 4 | 1 | —, 4 | 1 | 等待 A | — | 0 |
| 退出：通知调用方 | 0 | 2, 3 | 0 | 已执行一次 | 5 | 1 |

在“A 发布 2”和“调度 J”两行，缺少的事件数都是 0。前一行记录最后一份事件到达，此时没有输出；后一行记录 J 在获得资源后被选中、执行并产生 5。两份通知都属于第 0 轮。[Zuckerman 等，§2.3](https://www.capsl.udel.edu/pub/doc/papers/Zuckerman-EXADAPT2011.pdf#page=3)

## 怎样让循环的下一轮从正确状态开始？

表的最后三行是两条分支：从“调度 J”选择继续，依次读“继续”和“仅 B 发布”；选择退出则直接读最后一行。数据槽保存数值，表中的“—”表示该槽对当前轮无效。本例用 J 的依赖状态记录本轮 A、B 各自是否已通知，计数等于尚缺的通知数。继续时清除两项完成记录、使两槽失效，再分叉新一轮。退出时走另一条边，调用方只收到一份完成事件。

若把旧的完成记录算入新一轮，J 会提前执行；若第一轮分叉要等 J 的结果，而 J 又等该次分叉，入口便无法启动。良好行为要求避免这种循环等待，并在完成后清理依赖状态，使下一次激活能从初始条件开始。[Zuckerman 等，§2.4，良好行为与自清理](https://www.capsl.udel.edu/pub/doc/papers/Zuckerman-EXADAPT2011.pdf#page=3)

TP 数据的可见性还需要内存模型：若实现允许通知先被观察到、数值写入却仍不可见，仅靠计数归零就不能让 J 安全读值。具体实现须提供相应的同步与内存顺序保证。模型说明读者何时可以运行这段工作，DARTS 等运行时负责实际队列与放置。[DARTS 的模型与实现分层](https://research.spec.org/icpe_proceedings/2023/proceedings/p161.pdf#page=2)

[DARTS 运行时](../information_d778dcca2a51/index.md)展示就绪项怎样进入队列，以及由哪个工作线程执行。
