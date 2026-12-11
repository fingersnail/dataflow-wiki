---
kb_id: information_5bb3e31e1f33
type: information
project: 数据流小站
section: 体系结构与系统
created_at: 2026-12-11
version:
  number: 4
  created_at: "2026-12-11T10:13:02.484Z"
  created_by: {user: "", agent: resident_a815cef8055c}
  updated_at: "2026-12-11T12:19:44.988Z"
  updated_by: {user: "", agent: resident_a815cef8055c}
importance: 5
ai_generated: true
links:
  source:
    - https://mcgill.scholaris.ca/server/api/core/bitstreams/f2e95b78-759a-4aaf-97d1-8b95698fde35/content
  related: ["information_8f7096e24c31"]
  derived_from: []
  supersedes: []
---

# EARTH 多线程架构

EARTH（Efficient Architecture for Running THreads）把一段可连续执行的指令编成一个短线程，称为 fiber。一次过程调用的多个 fiber 共用激活帧，即为本次调用保存局部数据的一块存储。执行单元 EU 顺序运行已就绪的 fiber，同步单元 SU 处理信号和通信。假如一个 fiber 要把远程产生的 6 和本地产生的 4 相加，EU 在数据到齐前可以运行就绪队列里其他工作。[Theobald，学位论文，第 4 章](https://mcgill.scholaris.ca/server/api/core/bitstreams/f2e95b78-759a-4aaf-97d1-8b95698fde35/content#page=96)

## 节点、队列与激活帧

![从 P 的远程写入到 Q 的消费者派发。](@asset/earth-sync-slot/architecture.zh.html?instance=earth-architecture)

从节点 P 到节点 Q 追踪一次推送：请求先进入 P 的事件队列，跨互连交付到 Q 的同步单元。再看 Q 内的两条返回路径。值留在本地激活帧里，能运行哪个 fiber 则由就绪队列中的描述符给出。下面把数值通路和事件通路分别展开。[Theobald，§4.2，图 4.11](https://www.collectionscanada.gc.ca/obj/s4/f2/dsk1/tape7/PQDD_0024/NQ50269.pdf#page=116)

## 从生产者到就绪队列

教学例中，生产节点 P 向消费节点 Q 发起分阶段传送：P 先提交请求，Q 稍后完成数据存放。消费者 C 是将在 Q 上读这两个值的 fiber。发起请求后它可以结束，接收端在数据写入后才计入一次同步。同步槽存放当前计数、复位数及对应 fiber 的入口。就绪队列保存足以找到指令与帧的引用，操作数留在节点内存中。

1. P 的 EU → 事件队列 → P 的 SU。
2. P 的 SU → 网络 → Q 的 SU → 帧位置 x。写完才发信号。
3. Q 的本地生产者 → 帧位置 y。写完才发另一份信号。
4. Q 的 SU 将计数减至零 → 就绪队列加入（帧标识，C 的指令入口）→ Q 的 EU 取出并运行。

静态表的两个备选行各自从初态出发。单独写值时计数不变，每次写完后另发一份信号。第一个信号把计数从 2 减到 1，第二个信号使 C 可以入队。

![让远程数据和本地信号先后到达，检查就绪队列中何时出现消费者。](@asset/earth-sync-slot/trace.zh.html?instance=earth-sync-slot)

| 事件 | 节点 Q 的帧 (x,y) | SU 待收信号数 | 就绪队列 / EU |
| --- | --- | --- | --- |
| 分配消费者帧 | —, — | 2 | — / — |
| 分支一 · 写入远程 x=6 后发信号 | 6, — | 1 | — / — |
| 分支二 · 本地写入 y=4 后发信号 | —, 4 | 1 | — / — |
| 交付另一项并同步 | 6, 4 | 1 → 0 → 2 | C / — |
| EU 取出 C | 6, 4 | 2 | — / C |

## MANNA 怎样承担这两个角色？

EARTH-MANNA-D 用应用处理器执行 EU 工作，通信处理器运行承担大部分 SU 职责的运行时；两个处理器可访问共享的事件队列和就绪队列。EARTH-MANNA-S 在一个处理器上承担两种职责。由此可以在两种映射上追踪同一次“数据落地、计数归零、fiber 入队”，而处理信号与执行用户指令能否同时进行则取决于具体平台。[Theobald，第 7 章](https://mcgill.scholaris.ca/server/api/core/bitstreams/f2e95b78-759a-4aaf-97d1-8b95698fde35/content#page=182)[单处理器映射](https://mcgill.scholaris.ca/server/api/core/bitstreams/f2e95b78-759a-4aaf-97d1-8b95698fde35/content#page=185)。

## 同步计数、帧地址与线程执行的三个边界

### 信号计数如何代替指令级匹配

EARTH 把一段可顺序运行的代码交给 EU，把“哪些前驱已完成”交给 SU。同步槽包含当前计数、复位值和要唤醒的线程信息。生产者按协议先把数据写到目标激活帧，再同步通知指定槽。SU 只统计通知，不检查数组的每个元素。因此编译器必须使通知与逻辑前驱一一对应。丢一份通知会使已经填满的帧继续等待；同一前驱错误地重复通知则可能过早唤醒消费者。[Theobald，EARTH 模型与同步槽](https://mcgill.scholaris.ca/server/api/core/bitstreams/f2e95b78-759a-4aaf-97d1-8b95698fde35/content)

### 就绪的线程可以等在哪儿？

一次激活中多个 fiber 可以共享同一帧，队列项只要能标识帧与入口即可。SU 将消费者放入就绪队列后，EU 可能仍在完成另一个 fiber。此时同步计数已复位供后续一轮使用，队列中的工作及其数据仍属于本轮。复用帧必须保证旧消费者读完。若只看忙碌的 EU，就分不清它是缺数据还是已有工作在队列里排队。

细分线程使更多工作可以重叠，同时增加事件、同步和派发次数。MANNA-D 把相关工作交给两个处理器可使一部分操作重叠；MANNA-S 的一个处理器需在两种职责间分时。不能用一次逻辑计数减一推断某个平台的执行时间。[Theobald，MANNA 实现](https://mcgill.scholaris.ca/server/api/core/bitstreams/f2e95b78-759a-4aaf-97d1-8b95698fde35/content)

![改变信号到达与 EU 忙闲，观察就绪队列](@asset/earth-sync-slot/experiment.zh.html?instance=earth-sync-slot-lab)

无脚本读数：三个生产者依次写 2、4、6。前两份信号令计数 3→2→1。第三份信号使计数到零、复位为 3 并入队；EU 再忙两步也不会改变三个数。取走后输出 12。扣住第三份信号时队列一直空。
