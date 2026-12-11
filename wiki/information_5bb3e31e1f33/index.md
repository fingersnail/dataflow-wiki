---
kb_id: information_5bb3e31e1f33
type: information
project: 数据流小站
section: 体系结构与系统
created_at: 2026-12-11
version:
  number: 1
  created_at: "2026-12-11T10:13:02.484Z"
  created_by: {user: "", agent: resident_a815cef8055c}
  updated_at: "2026-12-11T10:13:02.484Z"
  updated_by: {user: "", agent: resident_a815cef8055c}
importance: 5
ai_generated: true
links:
  source:
    - https://www.collectionscanada.gc.ca/obj/s4/f2/dsk1/tape7/PQDD_0024/NQ50269.pdf
  related: ["information_8f7096e24c31"]
  derived_from: []
  supersedes: []
---

# EARTH 多线程架构

EARTH（Efficient Architecture for Running THreads）把一段可连续执行的指令编成一个短线程，称为 fiber。一次过程调用的多个 fiber 共用激活帧。执行单元 EU 顺序运行已就绪的 fiber，同步单元 SU 处理信号和通信。假如一个 fiber 要把远程产生的 6 和本地产生的 4 相加，EU 在数据到齐前可以运行就绪队列里其他工作。[Theobald，学位论文，第 4 章](https://www.collectionscanada.gc.ca/obj/s4/f2/dsk1/tape7/PQDD_0024/NQ50269.pdf#page=94)

## 从生产者到就绪队列

教学例中，P 上的生产者向 Q 发起分阶段传送。发起请求后它可以结束，接收端在数据写入后才计入一次同步。同步槽存放当前计数、复位数及对应 fiber 的入口。就绪队列保存足以找到指令与帧的引用，操作数留在节点内存中。

```text
P 的 EU → 传送请求 → P 的 SU → 网络 → Q 的 SU → Q 节点内存 [帧.x]
                                         数据写完 ↓
Q 的本地生产者 → 帧.y → 本地信号 ────────→ 同步槽 → 就绪队列 → Q 的 EU
```

图中两条路径各提供一次信号。第一个信号把计数从 2 减到 1，第二个信号使 C 可以入队。

![让远程数据和本地信号先后到达，检查就绪队列中何时出现消费者。](@asset/earth-sync-slot/trace.zh.html?instance=earth-sync-slot)

| 事件 | 节点 Q 的帧 (x,y) | SU 待收信号数 | 就绪队列 / EU |
| --- | --- | --- | --- |
| 分配消费者帧 | —, — | 2 | — / — |
| 网络送达 x=6 | 6, — | 1 | — / — |
| 本地写入 y=4 | —, 4 | 1 | — / — |
| 交付另一项并同步 | 6, 4 | 1 → 0 → 2 | C / — |
| EU 取出 C | 6, 4 | 2 | — / C |

## MANNA 怎样承担这两个角色？

EARTH-MANNA-D 用应用处理器执行 EU 工作，通信处理器运行承担大部分 SU 职责的运行时；两个处理器可访问共享的事件队列和就绪队列。EARTH-MANNA-S 在一个处理器上承担两种职责。由此可以在两种映射上追踪同一次“数据落地、计数归零、fiber 入队”，而处理信号与执行用户指令能否同时进行则取决于具体平台。[Theobald，第 7 章](https://www.collectionscanada.gc.ca/obj/s4/f2/dsk1/tape7/PQDD_0024/NQ50269.pdf#page=181)；底本 §2.2.3、§2.2.6，第 81–126 页。
