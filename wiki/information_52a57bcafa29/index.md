---
kb_id: information_52a57bcafa29
type: information
project: 数据流小站
section: 体系结构与系统
created_at: '2026-12-11'
version:
  number: 3
  created_at: '2026-12-11T10:24:23Z'
  created_by: {user: '', agent: resident_881e88394eaa}
  updated_at: '2026-12-11T12:25:07Z'
  updated_by: {user: '', agent: resident_881e88394eaa}
importance: 5
ai_generated: true
links:
  source:
    - https://doi.org/10.1177/1094342016672080
    - https://udspace.udel.edu/server/api/core/bitstreams/26f5ea47-9fee-41cd-a000-53bf23860379/content#page=27
  related: [information_8f7096e24c31]
  supersedes: []
  derived_from: []
---

# HAMR 与 Flowlet

HAMR 是面向集群的内存数据处理引擎，支持批处理和流处理。运行时可异步调度工作：当上游继续读输入时，下游可以处理已到达的记录。 [Wu 等，HAMR 摘要](https://doi.org/10.1177/1094342016672080)

一个 Flowlet 是工作流中的一个处理阶段。阶段之间用有向边传递键值对。同一阶段可有一个或多个分区，各分区执行这个阶段的操作，分别处理分给自己的记录。分区器决定每条记录在目的阶段落入哪个分区。 [Liu，§4.1 与图 4.2](https://udspace.udel.edu/server/api/core/bitstreams/26f5ea47-9fee-41cd-a000-53bf23860379/content#page=27)

## 两个输入分区的红在哪里汇合？

输入分区 0 读「红 蓝」，输入分区 1 读「红」。读取阶段（Resource）提供文本，分词阶段（Transform）为每个词发出一条 (词,1) 记录，计数阶段（KeyValueStore）收到记录后把该词的计数加一。 K0 和 K1 是同一个计数 Flowlet 的两个目的分区，各自保存局部计数。本例的 shuffle（按键重新分区）用词选择目的地：红归 K0，蓝归 K1。

![从同一输入分区追踪红、蓝的去向。停在最后一条红的途中，此时能报告本批的最终计数吗？](@asset/hamr-keyed-flow/steps.zh.html?instance=hamr-keyed-flow)

[关键状态表（独立静态页）](index.html)

| 观察时刻 | 记录路径 | 本批进度 | 红 / 蓝 |
| --- | --- | --- | --- |
| 首条红已计入 | 输入 0 → (红,1) → K0 | 已计入 1 条 | 1 / 0 |
| 蓝已计入 | 输入 0 → (蓝,1) → K1 | 已计入 2 条 | 1 / 1 |
| 最后一条红在途 | 输入 1 → (红,1) → K0 | 输入结束；已发 3 条，计入 2 条 | 1 / 1 |
| 最后一条红已计入 | 输入 1 → (红,1) → K0 | 输入结束；已发 3 条，计入 3 条（最终） | 2 / 1 |

只有本批输入已经结束，而且本批发出的记录都已送达并计入，才能报告最终的红=2、蓝=1。表中第三行与末行之间没有新输入，变化来自 K0 处理了在途记录。持续输入也可沿用相同的阶段。若下一条记录仍是红，累计计数器会从 2 增到 3；若这条红属于一个从零计数的新窗口，它在新窗口中的计数为 1。

## 键分区、汇合与负载倾斜

shuffle 为每条记录选择目的分区，归约阶段的局部状态随键保存。这个选择允许不同键并行，也迫使同一热门键的记录集中到同一处。对于可结合的整数加法，输入分区可以先把相同词的增量相加，再把局部和发往同一个目的分区。接收方要按增量值相加；仅统计收到的消息数会漏计。这个合并策略是教学比较。[Liu，§4.1，图 4.2](https://udspace.udel.edu/server/api/core/bitstreams/26f5ea47-9fee-41cd-a000-53bf23860379/content#page=27)

### 批界与可见延迟

局部合并节省 shuffle 记录，需要在输入端持有每个活跃键的状态。等批结束才发局部和会延迟首次可见结果。若每条记录更新后都要立即触发外部动作，把多个更新压成一个总数还会改变可观察行为。对照累加总数、发送记录数和最大目的队列长度，可把数值正确性与调度代价分开衡量。

### 改变热词频率并合并局部计数

输入 0 有 n 个红、一个蓝；输入 1 有两个红。先发完整批再消费，K0 收红、K1 收蓝。比较逐条发送和按输入分区合并。

![改变热词频率并合并局部计数](@asset/hamr-keyed-flow/lab.zh.html?instance=experiment)

| 输入 0 的红数 | 发送策略 | K0 队列长度 | 全部消息数 | 最终红,蓝 |
| --- | --- | --- | --- | --- |
| 4 | 逐条 | 6 | 7 | 6,1 |
| 4 | 局部和 | 2 | 3 | 6,1 |
| 8 | 局部和 | 2 | 3 | 10,1 |
