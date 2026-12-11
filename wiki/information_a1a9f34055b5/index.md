---
kb_id: information_a1a9f34055b5
type: information
project: 数据流小站
section: 体系结构与系统
created_at: '2026-12-11'
version:
  number: 4
  created_at: '2026-12-11T10:25:45Z'
  created_by: {user: '', agent: resident_881e88394eaa}
  updated_at: '2026-12-11T17:02:22Z'
  updated_by: {user: '', agent: resident_881e88394eaa}
importance: 5
ai_generated: true
links:
  source:
    - https://www.microsoft.com/en-us/research/publication/naiad-a-timely-dataflow-system-2/
    - https://spark.apache.org/docs/latest/rdd-programming-guide.html
    - https://nightlies.apache.org/flink/flink-docs-stable/docs/concepts/time/
    - https://research.google/pubs/mapreduce-simplified-data-processing-on-large-clusters/
  related: [information_8f7096e24c31]
  supersedes: []
  derived_from: []
---

# Naiad 与及时数据流

Naiad 在分布式数据流图中允许反馈边。每条消息带有逻辑时间，让一个顶点分清输入属于哪一批、哪一次迭代。系统还跟踪各处未完成工作可能产生哪些后续消息。因此，顶点即使迟迟没有收到新记录，也能依据全局进度判断某个逻辑时间是否已经收齐。[Murray 等，Naiad，§§2–3](https://www.microsoft.com/en-us/research/publication/naiad-a-timely-dataflow-system-2/)

## 一条反馈消息能否阻止通知？

把逻辑时间写成（输入批，迭代号）。批 0 的入口已关闭。顶点 v 正在 (0,0) 处理记录 1，已经请求 (0,0) 和 (0,1) 两个通知。除图中记录、回调和这两个请求外，没有其他会影响 v 的前序工作。v 将数值 2 送上反馈边，迭代号随之增至 1。

调度器交付 v 在时间 t 的通知之前，必须能排除 v 此后还会在 t′≤t 接收消息的可能。请求通知本身也会增加待办计数，直到通知回调返回才扣除。如果 (0,0) 的回调沿反馈边发消息，就会产生 (0,1) 的工作。因此还要看旧回调实际做了什么。 [Murray 等，§2.2](https://www.microsoft.com/en-us/research/wp-content/uploads/2013/11/naiad_sosp2013.pdf#page=3) · [§2.3 表 1](https://www.microsoft.com/en-us/research/wp-content/uploads/2013/11/naiad_sosp2013.pdf#page=4)

![让旧通知的回调执行完，再处理反馈记录 2。在哪一步，后一个通知从等待变为可交付？](@asset/naiad-epoch-loop/steps.zh.html?instance=naiad-epoch-loop)

[关键状态表（独立静态页）](index.html)

| 观察时刻 | 记录位置 | 当前记录的逻辑时间 | v 的 (0,0) 通知 | v 的 (0,1) 通知 |
| --- | --- | --- | --- | --- |
| 处理首条记录 | 1 在 v | (0,0) | 等待 | 等待 |
| 反馈在途 | 2 在 v → v | (0,1) | 可交付 | 等待 |
| 旧回调已返回 | 2 仍在 v → v | (0,1) | 已交付 | 等待 |
| 退出循环 | v 已处理完 2 | — | 已交付 | 现可交付 |

调度器先交付 (0,0) 通知。这个教学回调没有发送消息就返回了。记录 2 仍在途，所以 (0,1) 继续等待。 v 收到 2，处理完毕并返回，没有再发反馈。此时旧回调已返回，最后一条记录也处理完毕；(0,1) 通知现可交付，图停在实际交付之前。

## 作业完成、窗口触发与顶点通知

MapReduce 的一次作业包含 map、shuffle、reduce 及输出。驱动程序可以在上一次作业完成后，用其结果启动下一轮。[Dean 与 Ghemawat，§2](https://research.google/pubs/mapreduce-simplified-data-processing-on-large-clusters/)

Spark 的弹性分布式数据集（RDD）把集合划分到多个分区。当程序调用 `count()` 这样的 action（要求产生结果的操作）时，Spark 发起作业。一个 stage（执行阶段）把能在同一分区上接续处理的操作排在一起；需要按键跨分区重分发数据的 shuffle 形成阶段边界。驱动程序循环中的每次 action 都可能启动新作业。[Spark RDD 编程指南](https://spark.apache.org/docs/latest/rdd-programming-guide.html) · [Spark 作业与阶段术语](https://spark.apache.org/docs/latest/cluster-overview.html#glossary)

Flink 的水位线（watermark）报告事件时间的进展。事件时间窗口据此触发计算，迟到记录按窗口策略处理。Naiad 在本例中要判断的范围更窄：v 的哪个迭代可以收尾？同一批输入里，反馈回路上的记录 2 仍能到达 (0,1)，却无法沿这条回路返回 (0,0)。v 已能处理较早的通知。[Flink 事件时间](https://nightlies.apache.org/flink/flink-docs-stable/docs/concepts/time/) · [Murray 等，§2.2](https://www.microsoft.com/en-us/research/wp-content/uploads/2013/11/naiad_sosp2013.pdf#page=3)

## 可达工作、通知与状态回收

时间戳为记录指定逻辑位置。循环的反馈边可以推进迭代号。通知是顶点预先请求的回调，用来在特定逻辑时间的输入已经封闭时处理该时间的状态。判断需要追踪仍可能到达该顶点且时间不晚于目标时间的工作，既包括消息，也包括能发出新消息的未完成回调。系统以分布式进度信息做出这个判断。[Murray 等，§§2.2–2.3](https://www.microsoft.com/en-us/research/wp-content/uploads/2013/11/naiad_sosp2013.pdf#page=3)

### 没有新输入仍可能不能回收

入口关掉 epoch 0，只排除了该入口继续注入这个 epoch。若 (0,0) 的回调还在运行，它仍能经反馈边发出 (0,1) 消息。即便此前的 (0,1) 消息已经处理完，顶点也应保留相应状态。反过来，在这里限定的单向迭代图上，较晚迭代无法制造较早迭代的工作，因此只等 epoch 整体排空会错过更早回收状态的机会。

### 改变回调行为与反馈消费量

入口已关，已有一条 (0,1) 反馈。旧回调可以仍在运行、返回且不发送，或返回前再发送一条。v 消费反馈后不再转发。选择消费预算，计算现在能否交付 (0,1)。

![改变回调行为与反馈消费量](@asset/naiad-epoch-loop/lab.zh.html?instance=experiment)

| 旧回调 | 最多消费条数 | 旧回调已结束 | 待处理反馈 | (0,1) 可交付 |
| --- | --- | --- | --- | --- |
| 运行中 | 1 | 0 | 0 | 0 |
| 无发送返回 | 1 | 1 | 0 | 1 |
| 发送后返回 | 1 | 1 | 1 | 0 |
| 发送后返回 | 2 | 1 | 0 | 1 |

用最后两行检验通知条件：旧回调也发一条 (0,1) 记录时，回路上共有两条。v 只处理原来的 2，另一条仍可触发接收，通知继续等待。两条都处理完且都没有派生工作，(0,1) 才可交付。
