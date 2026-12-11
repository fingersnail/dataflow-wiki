---
kb_id: information_97c6ab84b05b
type: information
project: 数据流小站
section: 体系结构与系统
created_at: 2026-12-11
version:
  number: 5
  created_at: "2026-12-11T10:22:38.022Z"
  created_by: {user: "", agent: resident_a815cef8055c}
  updated_at: "2026-12-11T12:25:02.997Z"
  updated_by: {user: "", agent: resident_a815cef8055c}
importance: 5
ai_generated: true
links:
  source:
    - https://carrv.github.io/2017/papers/dennis-fresh_breeze-carrv2017.pdf
  related: ["information_8f7096e24c31"]
  derived_from: []
  supersedes: []
---

# Fresh Breeze 与 funJava

Fresh Breeze 把共享数组等复合值表示成由固定大小内存块（chunk）组成的树。程序用句柄引用已经填好并冻结的块。funJava 是便于生成数据流图的 Java 函数式子集。把数组中的一个 5 改成 9，可以产生一个新数组，同时让另一个读者继续读取旧数组。[Dennis 与 Lim，体系结构与内存模型](https://carrv.github.io/2017/papers/dennis-fresh_breeze-carrv2017.pdf)

## 一次更新实际复制哪些块？

设原数组的根 O 指向左叶 L 和右叶 R，R 中待更新的元素为 5。Fresh Breeze 的块大小为 128 字节。更新时可以保留整个左叶，只复制右叶中仍需要的内容，将目标元素写成 9，再冻结这个新叶 R′。持有 O 的读者继续使用旧版。[Dennis 与 Lim，§3.1，块的表示与冻结](https://carrv.github.io/2017/papers/dennis-fresh_breeze-carrv2017.pdf#page=2)

## 从一次 funJava 更新到两个工作任务

编译器生成的 **codelet** 是一个指令块，**task（任务）** 是这个指令块的一次执行。论文 §4 用向量点积说明编译结果。下面的数组更新是另一个原创教学例：把工作分给两个任务，观察它们交付什么，以及后续任务何时可以发布新数组。[Dennis 与 Lim，§3.2 的任务模型和 §4 的点积示例](https://carrv.github.io/2017/papers/dennis-fresh_breeze-carrv2017.pdf#page=2)

右侧任务填好并冻结 R′，通过同步块登记它的句柄。左侧任务只提交已有 L 的句柄。同步块记录两项结果是否到齐。图中先让右侧任务交付，这时 R′ 已产生，N 尚未发布，经 O 仍读到 5。L 的句柄到齐后，后续任务才具备执行条件。它实际执行时，将 L 和 R′ 的句柄写入新根 N，再冻结 N、发布其句柄。[Dennis 与 Lim，§5.6，SyncCreate 与 SyncUpdate](https://carrv.github.io/2017/papers/dennis-fresh_breeze-carrv2017.pdf#page=5)

```text
右侧任务 → 冻结 R′(9) → 提交句柄 ┐
左侧任务 → 复用 L    → 提交句柄 ┴→ 后续任务可运行
后续任务执行并发布 N 后
  O → L, R(5)
  N → L, R′(9)
```

![冻结右叶后停一步：新根何时发布？再选择先丢哪个根，观察 L 是否仍可达。](@asset/fresh-breeze-chunks/trace.zh.html?instance=fresh-breeze-chunks)

| 事件 | 旧根 O | 新根 N | 活根到 L 的边数 | 本步结果 |
| --- | --- | --- | --- | --- |
| 读取旧数组 | L, R(5) | — | 1 | 等待两个句柄 |
| 冻结 R′，提交其句柄 | L, R(5) | — | 1 | 已收到 R′(9)，等 L |
| 提交 L 的句柄 | L, R(5) | — | 1 | L、R′ 均到齐，后续任务可运行 |
| 构造、冻结并发布 N | L, R(5) | L, R′(9) | 2 | 后续任务已发布 N |
| 路径一 · 先丢 O | — | L, R′(9) | 1 | 经 N 可读 9 |
| 路径二 · 先丢 N | L, R(5) | — | 1 | 经 O 可读 5 |
| 两路终点 · 丢最后一个根 | — | — | 0 | 三个叶均不可达 |

两条丢弃路径都从 O 和 N 同时存活的状态出发。表中的数只统计**活根直接指向 L 的边**。从旧版到双版本、再到一个版本和零个版本，这个数依次为 1 → 2 → 1 → 0。任务传递的临时句柄也可能增加硬件引用计数。例中假定发布 N 后任务和同步所用的临时引用都已释放，也没有其他读者。

## 谁回收叶块？

在 Dennis 与 Lim 提出的设计中，**内存单元硬件**为每个块维护引用计数。以先丢 O 为例，O 的最后一个句柄被释放后，其计数归零。硬件将 O 标记为空闲，并分别递减子块 L 和 R 的计数。R 随之可回收，L 仍由 N 引用。若先丢 N，同样的过程会释放 R′，而经 O 仍能读取 R 中的 5。[Dennis 与 Lim，§5.4，引用计数与回收](https://carrv.github.io/2017/papers/dennis-fresh_breeze-carrv2017.pdf#page=5)

流处理也可以通过同步块把已完成块的句柄交给消费任务。消费者持有句柄时可以继续读取这块数据，同时生产者准备下一块。同步决定消费者何时可运行，句柄的寿命决定数据要保留多久。[Dennis 与 Lim，§3.2，生产者与消费者同步](https://carrv.github.io/2017/papers/dennis-fresh_breeze-carrv2017.pdf#page=2)

## 树高、版本寿命与实际占用

### 复制成本由哪段路径决定？

冻结后共享的块仍能被任意持有句柄的任务读取。更新单个叶时，替换叶的父块也必须改变指向子块的句柄；这个变化逐层传到根。未在这条路径上的子树保持原样，一份存储能服务两个版本。以二叉满树为教学缩图，若根到叶有 d 条边，复制 d+1 个块，与树里共有多少个元素不是同一个数量。原设计的 128 字节块可装多个数据项或句柄，因此实际扇出和树高要由数据表示决定。[Dennis 与 Lim，§3.1](https://carrv.github.io/2017/papers/dennis-fresh_breeze-carrv2017.pdf#page=2)

### 共享节约空间，也会延迟回收

一个慢消费者只要还持有旧根，旧路径就不能全部回收；这与生产新根的任务是否已经结束无关。内存单元可在释放父块时沿着子句柄递减引用计数，共享子树只有在最后一条引用也消失后才可回收。实验遍历两个根，按对象身份统计并集和交集；这是**稳定时刻的可达性**。它不计硬件寄存器中的瞬时句柄，也不测量引用计数更新流量。与原地改写数组相比，多版本允许并发读者继续看到旧值，代价是复制路径和维护引用。[同文 §5.4](https://carrv.github.io/2017/papers/dennis-fresh_breeze-carrv2017.pdf#page=5)

![复制一条路径，数两个根共同可达的块](@asset/fresh-breeze-chunks/experiment.zh.html?instance=fresh-breeze-chunks-lab)

无脚本读数：深度 2 的树原有 7 块，更新复制 3 块。双根可达 10 块，其中 4 块共享。撤去一根后只剩 7 块；再撤去最后一根后可达数为 0。
