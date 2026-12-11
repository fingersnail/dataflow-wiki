---
kb_id: information_d778dcca2a51
type: information
project: 数据流小站
section: 体系结构与系统
created_at: 2026-12-11
version:
  number: 2
  created_at: "2026-12-11T10:23:14.654Z"
  created_by: {user: "", agent: resident_a815cef8055c}
  updated_at: "2026-12-11T10:31:33.606Z"
  updated_by: {user: "", agent: resident_a815cef8055c}
importance: 5
ai_generated: true
links:
  source:
    - https://www.capsl.udel.edu/pub/doc/theses/master/Suetterlein-master.pdf
    - https://github.com/szuckerm/DARTS
  related: ["information_8f7096e24c31"]
  derived_from: []
  supersedes: []
---

# DARTS 运行时

DARTS（Delaware Adaptive Run-Time System）在普通多核上调度短小、运行至完成的工作单元 codelet。它把共享一次调用上下文的 codelet 组织为 threaded procedure（TP）。运行时既可分派一个新 TP，也可将已就绪的 codelet 交给工作线程。这两种决定影响数据在哪里以及哪条队列会积压。[Suetterlein，学位论文，第 4 章](https://www.capsl.udel.edu/pub/doc/theses/master/Suetterlein-master.pdf#page=49)

## 把同一张图切成多大？

设 A 算 2×3，B 算 4×5，J 把两项相加。J 的初始依赖数为 2。粗粒度映射把两条支路分别封装为子 TP，TP 调度器可把待运行的过程分到不同簇；细粒度映射在一个 TP 中创建 A、B 两个初始就绪节点。取一个 A 先完成的合法次序，以下是队列条目和计数的变化。

![选择不同分派粒度，追踪同一个分叉与汇合。](@asset/darts-ready-pools/trace.zh.html?instance=darts-ready-pools)

| 事件 | 可分派的过程 | 可执行的 codelet | 汇合 J 缺几项 |
| --- | --- | --- | --- |
| 提交工作图 | P | — | 2 |
| 以过程为单位分派 | PA, PB | — | 2 |
| 在一个过程内分派 | — | A, B | 2 |
| A 完成 | — | B 或已派发 | 1 |
| B 完成 | — | J | 0 |

## 哪个队列供线程取工作？

原实现有 TP 调度器与 codelet 调度器。论文的静态策略将已就绪节点放入指定调度器的队列；动态策略让簇内调度器竞争一个共享就绪队列。TP 层还可以从其他簇取待运行的过程。于是一个只拥有本地空队列的线程，能否取得另一个线程排队的工作，取决于策略。它不会改变 J 必须等到 6 和 20 都写好才可算出 26 的规则。[论文 §4.2.1.4](https://www.capsl.udel.edu/pub/doc/theses/master/Suetterlein-master.pdf#page=54)；[DARTS 源码](https://github.com/szuckerm/DARTS)。图是手算的调度示意，底本 §3.3.2–3.3.3 的评估另涉及实际应用和平台。
