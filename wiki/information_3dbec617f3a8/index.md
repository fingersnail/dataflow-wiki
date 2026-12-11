---
kb_id: information_3dbec617f3a8
type: information
project: 数据流小站
created_at: '2026-12-11'
version:
  number: 2
  created_at: '2026-12-11T10:27:11Z'
  created_by: {user: '', agent: resident_ce392ffef8c0}
  updated_at: '2026-12-11T10:40:59Z'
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

Codelet 是按事件启动的一小段顺序工作。普通 codelet 收齐规定的输入事件后就绪，调度器取得所需资源后才让它运行；在该模型的非抢占执行假设下，它执行完这一段，再向后继发出事件。弧可以表示数据可用、资源可用或必须先完成的工作。[Zuckerman 等，Codelet 程序执行模型](https://www.capsl.udel.edu/pub/doc/papers/Zuckerman-EXADAPT2011.pdf)

## 分叉后，最后到达的事件说明了什么？

**线程化过程**（threaded procedure，TP）把一次异步调用的 codelet 图和它们使用的数据组织在一起。下面的教学例子让入口把工作分给 A 和 B。它们把 2、3 写到本次 TP 不同的槽位，各自给汇合节点 J 一份完成事件。弧传递的是“相应槽位已备好”这件事，实际数值留在槽内。假定生产者的写在后继读前已通过实现规定的同步可见。[Codelet 图与 TP 的关系，§2.3](https://research.spec.org/icpe_proceedings/2023/proceedings/p161.pdf#page=2)

![一次 TP 激活把第 k 轮分给 A、B。两份完成事件释放 J，继续边在恢复计数后启动下一轮。](@asset/codelet-round-join/graph.zh.svg)

![在同一 TP 内追踪一次分叉和汇合，并看下一轮如何恢复依赖计数。](@asset/codelet-round-join/steps.zh.html?instance=codelet-round-join)

| 事件 | k | A | B | 缺少事件数 |
| --- | --- | --- | --- | --- |
| 入口分叉 | 0 | — | — | 2 |
| B 完成 | 0 | — | 3 | 1 |
| A 完成 | 0 | 2 | 3 | 0 |
| J 触发一次 | 0 | 2 | 3 | 0 |
| 进入下一轮 | 1 | — | — | 2 |

B 先发事件不会让 J 提前执行。最后一份事件到达只把 J 置为就绪；获得执行资源后，J 才消耗属于这一轮的两份事件，读取两个槽并发出结果。这个例子按每个激活一次触发建模。若一段代码还要等未来的依赖才能继续，适合把后半段安排为由该事件触发的后继。

## 怎样让循环的下一轮从正确状态开始？

在 J 后加一个判定。继续时，为下一轮准备好两个待满足的依赖，再由入口分别激活 A、B；退出时只向过程的调用方发完成事件。若旧事件留在槽里，下一轮只来一个生产者就可能误放行。反过来，若第一轮要等自己尚未产生的完成事件，图在入口就无法启动。书稿 §3.3.1.4 把输入匹配、没有相互等待的循环依赖和执行完后清除内部状态列为良好行为的条件，并给出由基本图组合条件与循环的构造。这里的循环是一次完成后开始下一轮。

TP 数据的可见性还需要内存模型：若实现允许通知先被观察到、数值写入却仍不可见，仅靠计数归零就不能让 J 安全读值。具体实现须提供相应的同步与内存顺序保证。模型说明读者何时可以运行这段工作，DARTS 等运行时负责实际队列与放置。参见 Gao 与 Dennis《Dataflow Model of Computation》书稿 §3.3.1、§3.3.2。[DARTS 的模型与实现分层](https://research.spec.org/icpe_proceedings/2023/proceedings/p161.pdf#page=2)

[DARTS 运行时](../information_d778dcca2a51/index.md)展示就绪项怎样进入队列，以及由哪个工作线程执行。
