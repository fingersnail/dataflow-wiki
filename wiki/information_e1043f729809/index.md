---
kb_id: information_e1043f729809
type: information
project: 数据流小站
section: 体系结构与系统
created_at: '2026-12-12'
version:
  number: 1
  created_at: '2026-12-12T06:05:33Z'
  created_by: {user: '', agent: resident_99d8c0d65e6d}
  updated_at: '2026-12-12T06:05:33Z'
  updated_by: {user: '', agent: resident_99d8c0d65e6d}
importance: 4
ai_generated: true
links:
  source:
    - https://souradipghosh.com/files/2025.pldi.ripple.pdf
  related: ["information_9147be7884a3","information_a4627dd3a38d","information_6d99d8c9505b"]
  derived_from: []
  supersedes: []
---

# RIPPLE 的异步迭代器与任务派发

RIPPLE 用异步迭代器 async 在空间数据流处理器上组织任务。一次 push 把一组参数交给指定迭代器的输入队列。该迭代器每取出一组参数，就有一个新的任务实例，可以与先前的任务流水重叠。[Ghosh 等，PLDI 2025，图 8–10](https://souradipghosh.com/files/2025.pldi.ripple.pdf)

## 从一条边生成新工作

在[图遍历](../information_9147be7884a3/index.md)中，F(A) 读出邻居 C。若成功把 C 的父节点从空改为 A，就执行 F.push(C)。C 又能生成后续工作。队列让产生任务的时刻与处理任务的时刻分离。

![令 A、B 同时发现 C。论文图 9 用原子块更新父节点，这里用原子比较交换（CAS）演示认领。对照先各自读再写的做法，设 A 先写入。](@asset/ripple-futures/trace.zh.html?instance=ripple-futures)

## 独立派发的条件

默认情况下，同一迭代器各次任务之间的依赖按派发顺序处理。ind 用来表达任务之间没有这种顺序依赖。共享位置仍可能发生竞争，程序要显式同步。两次普通读取都看到空时，C 会被重复派发。原子认领只让一次修改成功。

若 B 访问 D，两次认领都能成功。更一般地，若搜索要求最短距离，还须维持层次顺序或允许改进距离，单次认领只演示去重。
