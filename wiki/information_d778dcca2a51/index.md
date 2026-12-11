---
kb_id: information_d778dcca2a51
type: information
project: 数据流小站
section: 体系结构与系统
created_at: 2026-12-11
version:
  number: 5
  created_at: "2026-12-11T10:23:14.654Z"
  created_by: {user: "", agent: resident_a815cef8055c}
  updated_at: "2026-12-11T12:25:42.704Z"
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

**P 是父过程**，保存两个乘积 a、b 和汇合节点 J。A 计算 2×3，B 计算 4×5。每个节点先将自己的乘积写入 P，再向 J 发送一次完成通知。J 的依赖计数起始为 2，收到两份通知才可执行加法。

**簇**是由一个 TP 调度器和若干 codelet 调度器组成的调度组。TP 调度器领取的是过程构造请求（TP closure），里面有构造函数和参数。构造出的 TP 可以把初始就绪的 codelet 登记到本簇的就绪队列中。选用动态策略时，簇内的工作线程从这条共享队列领取 codelet。[Suetterlein，§4.2.1.1–2](https://www.capsl.udel.edu/pub/doc/theses/master/Suetterlein-master.pdf#page=51) · [公开实现，取 TP 工作项并调用构造函数](https://github.com/szuckerm/DARTS/blob/7afa8993d6d8e8e7682a06d7f5a7ad64c6914ecf/src/scheduler/TPSchedPolicy.cpp#L221-L251)

图中两个簇的共享就绪队列分别记作 Q0、Q1。W0、W0′ 是簇 0 的两个工作线程，W1 属于簇 1。粗粒度路径由 P 提交两个子过程构造请求，细粒度路径由同一个 P 直接登记 A、B。两条轨迹都让 A 先完成。每行显示该事件之后的状态，只沿选定的一条路径往下读，∅ 表示空队列。

![选择分派子过程或分派 codelet。B 在哪个簇等待？J 入队时输出是多少？](@asset/darts-ready-pools/trace.zh.html?instance=darts-ready-pools)

| 事件 | 待构造的 TP 工作项 | Q0 / Q1（就绪队列） | J 缺几项 | P 中的 a, b | 输出 |
| --- | --- | --- | --- | --- | --- |
| 簇 0 构造父过程 P | — | ∅ / ∅ | 2 | —, — | — |
| 粗 · P 提交 PA、PB | C0: PA, PB | ∅ / ∅ | 2 | —, — | — |
| 粗 · 簇 0 领取并构造 PA | C0: PB | A / ∅ | 2 | —, — | — |
| 粗 · 簇 1 领取并构造 PB | — | A / B | 2 | —, — | — |
| 粗 · W0 从 Q0 取 A，写 6 并通知 J | — | ∅ / B | 1 | 6, — | — |
| 粗 · W1 从 Q1 取 B，写 20 并通知 J | — | ∅ / J | 0 | 6, 20 | — |
| 粗 · W1 从 Q1 取 J 并相加 | — | ∅ / ∅ | 0 | 6, 20 | 26 |
| 细 · P 在簇 0 登记 A、B | — | A, B / ∅ | 2 | —, — | — |
| 细 · W0 从 Q0 取 A，写 6 并通知 J | — | B / ∅ | 1 | 6, — | — |
| 细 · W0′ 从 Q0 取 B，写 20 并通知 J | — | J / ∅ | 0 | 6, 20 | — |
| 细 · W0 从 Q0 取 J 并相加 | — | ∅ / ∅ | 0 | 6, 20 | 26 |

## B 在哪条队列，空闲线程从哪里取？

采用**动态策略**时，粗粒度路径中 B 在 Q1，W1 从 Q1 直接领取。细粒度路径中 B 在 Q0，W0′ 从 Q0 领取。在工作线程实际取走 B 之前，B 由本簇共享队列持有。粗粒度路径前面的跨簇操作发生在 TP 层，此时簇 1 取走的是 PB 的构造请求，B 随后才在簇 1 出现。[动态策略与共享队列，§4.2.1.4.2](https://www.capsl.udel.edu/pub/doc/theses/master/Suetterlein-master.pdf#page=54) · [工作线程从所属 TP 调度器的队列取 codelet](https://github.com/szuckerm/DARTS/blob/7afa8993d6d8e8e7682a06d7f5a7ad64c6914ecf/src/scheduler/MSchedPolicy.cpp#L143-L185)

论文还列出两种不同的 codelet 调度策略。**静态策略**将就绪节点送到指定调度器。**工作窃取策略**允许本地队列已空的调度器从其他调度器的队列取走等待中的 codelet。两种映射在上图中都选用动态策略，并采用共享队列的入队路径。B 写好 20 后发出最后一份通知，J 进入发出通知的线程所在簇的队列。只有线程取走并执行 J 时，输出才变成 26。[Suetterlein，§4.2.1.4.1–3](https://www.capsl.udel.edu/pub/doc/theses/master/Suetterlein-master.pdf#page=54) · [依赖计数归零时的入队代码](https://github.com/szuckerm/DARTS/blob/7afa8993d6d8e8e7682a06d7f5a7ad64c6914ecf/src/threading/Codelet.cpp#L65-L80)

## 工作量不均时，队列所有权如何影响可用并行度？

### 分派地点与可运行性不是一个条件

一个 TP 有自己的帧，codelet 可以直接访问该帧保存的参数和中间值。移动尚未构造的 TP 请求只需传递构造信息；构造后才选中簇作为工作的起点。另一层决策发生在同一簇内：就绪说明逻辑依赖已满足，但并不保证恰巧有可为该队列服务的空闲线程。静态目标可以保持局部性；若分配失衡，一些线程无事可做而另一些队列仍有积压。动态共享池允许空闲线程领取下一个就绪节点，也使多个线程在同一队列上竞争。[Suetterlein，§4.2.1.4、§4.2.2](https://www.capsl.udel.edu/pub/doc/theses/master/Suetterlein-master.pdf#page=54)

### 一个较长任务对汇合的影响

实验不移动 TP，在同一簇同时提交 A、B、C、D 四项独立工作。除 A 外各需一拍。每个线程运行领取的工作至完成，闲时才再领取。静态策略按下标轮流指定线程；动态策略按 A 至 D 的顺序放入共享队列，同拍有多个空闲者时按线程号领取。所有工作完成的那一拍才可能启动一个依赖四项的汇合。这是一种规定了服务时间的排队模型，不包含缓存迁移、锁竞争、TP 调度线程帮忙执行或跨簇窃取。

![给同一簇分配长短不同的 codelet](@asset/darts-ready-pools/experiment.zh.html?instance=darts-ready-pools-lab)

无脚本读数：两个线程、A 耗五拍时，静态队列为 AC 和 BD，C 直到拍 6 才完成。共享队列让另一线程在前三拍做完 B、C、D，A 在拍 5 完成，汇合早一拍具备条件。
