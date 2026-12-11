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
    - https://udspace.udel.edu/items/bff1df93-a07e-4397-a6a5-979b3b546667/full
    - https://udspace.udel.edu/server/api/core/bitstreams/0f792429-977e-4d0d-ad25-3840dd6d2a13/content
    - https://github.com/szuckerm/DARTS
  related: ["information_8f7096e24c31"]
  derived_from: []
  supersedes: []
---

# DARTS 运行时

DARTS（Delaware Adaptive Run-Time System）在普通多核上调度短小、运行至完成的工作单元 codelet。它把共享一次调用上下文的 codelet 组织为 threaded procedure（TP）。运行时既可分派一个新 TP，也可将已就绪的 codelet 交给工作线程。这两种决定影响数据在哪里以及哪条队列会积压。[Suetterlein，学位论文，第 4 章](https://udspace.udel.edu/server/api/core/bitstreams/0f792429-977e-4d0d-ad25-3840dd6d2a13/content#page=49)

## 把同一张图切成多大？

**P 是父过程**，保存两个乘积 a、b 和汇合节点 J。A 计算 2×3，B 计算 4×5。每个节点先将自己的乘积写入 P，再向 J 发送一次完成通知。J 的依赖计数起始为 2，收到两份通知才可执行加法。

**簇**是由一个 TP 调度器和若干 codelet 调度器组成的调度组。TP 调度器领取的是过程构造请求（TP closure），里面有构造函数和参数。构造出的 TP 可以把初始就绪的 codelet 登记到本簇的就绪队列中。选用动态策略时，簇内的工作线程从这条共享队列领取 codelet。[Suetterlein，§4.2.1.1–2](https://udspace.udel.edu/server/api/core/bitstreams/0f792429-977e-4d0d-ad25-3840dd6d2a13/content#page=51) · [公开实现，取 TP 工作项并调用构造函数](https://github.com/szuckerm/DARTS/blob/7afa8993d6d8e8e7682a06d7f5a7ad64c6914ecf/src/scheduler/TPSchedPolicy.cpp#L221-L251)

图中两个簇的共享就绪队列分别记作 Q0、Q1。W0、W1 是簇 0 的两个工作线程，V 属于簇 1。粗粒度路径由 P 提交两个子过程构造请求，细粒度路径由同一个 P 直接登记 A、B。两条轨迹都让 A 先完成。每行显示该事件之后的状态，只沿选定的一条路径往下读，∅ 表示空队列。

两种映射是从 P 出发的备选路径。粗粒度路径只读“粗”行，先看构造请求从哪个 TP 池取出，再看就绪 codelet 在哪个簇的队列。细粒度路径只读“细”行，A、B 均由 P 登记在簇 0 的 Q0。

![选择分派子过程或分派 codelet。B 在哪个簇等待？J 入队时输出是多少？](@asset/darts-ready-pools/trace.zh.html?instance=darts-ready-pools)

| 事件 | 待构造的 TP 工作项 | Q0 / Q1（就绪队列） | J 缺几项 | P 中的 a, b | 输出 |
| --- | --- | --- | --- | --- | --- |
| 簇 0 构造父过程 P | — | ∅ / ∅ | 2 | —, — | — |
| 粗 · P 提交 PA、PB | C0: PA, PB | ∅ / ∅ | 2 | —, — | — |
| 粗 · 簇 0 的 TP 调度器取走 PA | C0: PB | ∅ / ∅ | 2 | —, — | — |
| 粗 · 构造 PA，将 A 登记到 Q0 | C0: PB | A / ∅ | 2 | —, — | — |
| 粗 · 簇 1 领取并构造 PB | — | A / B | 2 | —, — | — |
| 粗 · W0 开始 A | — | ∅ / B | 2 | —, — | — |
| 粗 · A 写 6，通知 J | — | ∅ / B | 1 | 6, — | — |
| 粗 · V 开始 B | — | ∅ / ∅ | 1 | 6, — | — |
| 粗 · B 写 20，通知 J | — | ∅ / J | 0 | 6, 20 | — |
| 粗 · V 从 Q1 取 J 并相加 | — | ∅ / ∅ | 0 | 6, 20 | 26 |
| 细 · P 在簇 0 登记 A、B | — | A, B / ∅ | 2 | —, — | — |
| 细 · W0 开始 A | — | B / ∅ | 2 | —, — | — |
| 细 · A 写 6，通知 J | — | B / ∅ | 1 | 6, — | — |
| 细 · W1 开始 B | — | ∅ / ∅ | 1 | 6, — | — |
| 细 · B 写 20，通知 J | — | J / ∅ | 0 | 6, 20 | — |
| 细 · W0 从 Q0 取 J 并相加 | — | ∅ / ∅ | 0 | 6, 20 | 26 |

### 同一个不均衡输入，W1 能取走 B 吗？

现在只看簇 0，固定父过程 P。W0 正执行耗时较长的 A，B 已就绪但尚未被取走，W1 空闲。两个乘积都未写入，J 还缺两份通知。三种策略只改变可领取 B 的线程。

| 簇内策略 | B 等在哪里 | W1 下一步能做什么 |
| --- | --- | --- |
| 静态绑定 | W0 的指定队列 | B 绑定 W0；W1 等待，W0 做完 A 后才能取 B。 |
| 动态共享 | 簇 0 的共享 codelet 就绪队列 | W1 可直接领取 B。 |
| 工作窃取 | W0 的 codelet 调度器队列 | W1 本地队列空，可尝试从同簇另一调度器的队列取走 B。只有成功才执行 B。 |

若 B 先完成，它先写 b=20 并通知 J，此时 a 仍空，计数为 1。A 后写 a=6 并通知，计数到 0；直到工作线程运行 J，输出才由空变为 26。跨簇从 TP 池取走 PB 则移动的是构造请求。[Suetterlein，§4.2.1.4.1–3，印刷页 41–43](https://udspace.udel.edu/server/api/core/bitstreams/0f792429-977e-4d0d-ad25-3840dd6d2a13/content#page=54)

## B 在哪条队列，空闲线程从哪里取？

采用**动态策略**时，粗粒度路径中 B 在 Q1，V 从 Q1 直接领取。细粒度路径中 B 在 Q0，W1 从 Q0 领取。在工作线程实际取走 B 之前，B 由本簇共享队列持有。粗粒度路径前面的跨簇操作发生在 TP 层，此时簇 1 取走的是 PB 的构造请求，B 随后才在簇 1 出现。[动态策略与共享队列，§4.2.1.4.2](https://udspace.udel.edu/server/api/core/bitstreams/0f792429-977e-4d0d-ad25-3840dd6d2a13/content#page=54) · [工作线程从所属 TP 调度器的队列取 codelet](https://github.com/szuckerm/DARTS/blob/7afa8993d6d8e8e7682a06d7f5a7ad64c6914ecf/src/scheduler/MSchedPolicy.cpp#L143-L185)

三种策略都在最后一次依赖通知到达时使 J 就绪。静态绑定把 J 放进指定调度器的队列，由该调度器执行。动态策略把 J 放进发出最后通知的簇的共享队列，簇内空闲调度器（包括 TP 调度器）都可以领取。簇内窃取策略把 J 放进使它就绪的调度器的本地队列，该调度器可自行执行，空闲的同簇调度器也可窃取。图中的动态调度由 B 发最后一次通知，粗粒度路径的 J 等在 Q1，细粒度路径的 J 等在 Q0。工作线程真正运行 J 时才写出结果。 [Suetterlein，§4.2.1.4.1–3](https://udspace.udel.edu/server/api/core/bitstreams/0f792429-977e-4d0d-ad25-3840dd6d2a13/content#page=54) · [依赖计数归零时的入队代码](https://github.com/szuckerm/DARTS/blob/7afa8993d6d8e8e7682a06d7f5a7ad64c6914ecf/src/threading/Codelet.cpp#L65-L80)

## 工作量不均时，队列所有权如何影响可用并行度？

### 分派地点与可运行性不是一个条件

一个 TP 有自己的帧，codelet 可以直接访问该帧保存的参数和中间值。移动尚未构造的 TP 请求只需传递构造信息；构造后才选中簇作为工作的起点。另一层决策发生在同一簇内：就绪说明逻辑依赖已满足，但并不保证恰巧有可为该队列服务的空闲线程。静态目标可以保持局部性；若分配失衡，一些线程无事可做而另一些队列仍有积压。动态共享池允许空闲线程领取下一个就绪节点，也使多个线程在同一队列上竞争。[Suetterlein，§4.2.1.4、§4.2.2](https://udspace.udel.edu/server/api/core/bitstreams/0f792429-977e-4d0d-ad25-3840dd6d2a13/content#page=54)

### 一个较长任务对汇合的影响

实验不移动 TP，在同一簇同时提交 A、B、C、D 四项独立工作。除 A 外各需一拍。每个线程运行领取的工作至完成，闲时才再领取。静态策略按下标轮流指定线程；动态策略按 A 至 D 的顺序放入共享队列，同拍有多个空闲者时按线程号领取。所有工作完成的那一拍才可能启动一个依赖四项的汇合。这是一种规定了服务时间的排队模型，不包含缓存迁移、锁竞争、TP 调度线程帮忙执行或跨簇窃取。

![给同一簇分配长短不同的 codelet](@asset/darts-ready-pools/experiment.zh.html?instance=darts-ready-pools-lab)

无脚本读数：两个线程、A 耗五拍时，静态队列为 AC 和 BD，C 直到拍 6 才完成。共享队列让另一线程在前三拍做完 B、C、D，A 在拍 5 完成，汇合早一拍具备条件。

## 论文怎样测量运行时开销？

Suetterlein 在 Intel 和 AMD 两套 x86 系统上用微基准测量运行时操作的开销，并用矩阵乘法与广度优先搜索评估应用性能。上图的 26 是给定输入的算术结果，2→1→0 是 J 已接收通知后仍缺的依赖数。上面的排队模型使用指定的任务耗时；在实际机器上比较策略，需要指定负载、映射和平台。[Suetterlein，摘要与评估](https://udspace.udel.edu/items/bff1df93-a07e-4397-a6a5-979b3b546667/full)
