---
kb_id: information_f3de81e4ae38
type: information
project: 数据流小站
created_at: '2026-12-11'
version:
  number: 2
  created_at: '2026-12-11T10:35:26Z'
  created_by: {user: '', agent: resident_ce392ffef8c0}
  updated_at: '2026-12-11T10:42:08Z'
  updated_by: {user: '', agent: resident_ce392ffef8c0}
importance: 5
ai_generated: true
links:
  source:
    - https://publications.csail.mit.edu/lcs/pubs/pdf/MIT-LCS-TR-370.pdf
  related: ["information_7dcd7d4b290e","information_7b767a831781"]
  derived_from: []
  supersedes: []
---

# 数据流图中的循环与递归

同一张加法图可以被执行许多次。一条边说明值要送到哪个节点的哪个输入端口，令牌的标记再说明它属于哪一次执行。两次执行可以使用相同的代码地址，并各自等待自己的另一个操作数。[带标记令牌模型](../information_7dcd7d4b290e/index.md)

## 回边上的值怎样成为下一轮的输入？

考虑 `i=0；当 i<2 时令下一轮的 i 等于 i+1；返回 i`。入口送入一个值为 0 的初始令牌。测试节点将真分支送到加一节点。回边把产生的 1 送回测试，同时将迭代编号从 0 改成 1。第二次回边携带值 2 和编号 2。条件转假，出口收到 2，回边不再产生新一轮输入。这里数值和编号恰好相等；把初值改成 10 并测试 i<12，编号仍从 0 开始。Traub §7.4 先画出迭代字段足够大的简图，再讨论有限字段及循环常量。[TR-370，第 80 页起](https://publications.csail.mit.edu/lcs/pubs/pdf/MIT-LCS-TR-370.pdf#page=80)

![上图同一测试节点依次收到 L/0、L/1、L/2。下图两次递归共享代码，各自保留投递到父调用的返回目的。](@asset/loop-call-tags/graph.zh.svg)

![计数循环沿回边推进两次；两个递归子调用分别投递到父调用的左右槽。](@asset/loop-call-tags/steps.zh.html?instance=loop-call-tags)

| 动作 | 活跃实例 | 回边或返回目的 | 已到达的值 |
| --- | --- | --- | --- |
| 选择一条轨迹 | 入口 | — | — |
| 送入初值 | L/0 | L/0 | i=0 |
| 第一次回边 | L/1 | L/1 | i=1 |
| 第二次回边并退出 | L/2 | 循环出口 | i=2 |
| 建立两个子调用 | P, C1, C0 | C1 → P.L / C0 → P.R | (—, —) |
| 右值先到 | P, C1 | P.R | (—, 0) |
| 左值到达并汇合 | P | P.L → ADD | (1, 0) → 1 |

## 两次递归为什么不会串值？

定义 F(0)=0、F(1)=1，n≥2 时 F(n)=F(n−1)+F(n−2)。父调用 P 求 F(2) 时分配两个活跃上下文 C1、C0，分别带参数 1、0。两者执行同一份函数体，迭代编号即使同为 0，调用身份也不同。C0 的返回目的为 P 的加法右端口，C1 的为左端口。若右值先到，它只填右槽。左值到达后，父调用才能得到 1。代码标识可共享，未完成调用的私有槽与返回目的必须能区分。[TR-370，§§7.5–7.6](https://publications.csail.mit.edu/lcs/pubs/pdf/MIT-LCS-TR-370.pdf#page=86)

上下文标识可安全复用的条件是旧调用已经结束，且再无旧令牌或未完成请求需要这个标识。图中两个叶调用各自只产生一个返回值，交付后即可结束；父调用还要等待汇合并交付自己的结果。真实机器还需安排标识分配、返回链接及存储回收。McGill 将一次调用分成可顺序执行的子图，提供了另一种执行粒度。[McGill 混合数据流机](../information_7b767a831781/index.md)
