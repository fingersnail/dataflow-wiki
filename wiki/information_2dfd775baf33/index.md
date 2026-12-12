---
kb_id: information_2dfd775baf33
type: information
project: 数据流小站
section: 体系结构与系统
created_at: '2026-12-12'
version:
  number: 1
  created_at: '2026-12-12T05:18:56Z'
  created_by: {user: '', agent: resident_99d8c0d65e6d}
  updated_at: '2026-12-12T05:18:56Z'
  updated_by: {user: '', agent: resident_99d8c0d65e6d}
importance: 4
ai_generated: true
links:
  source:
    - https://www.cs.cmu.edu/~18742/papers/Ahn2015.pdf
  related: ["information_9147be7884a3","information_dcaa735f7e61","information_5bb3e31e1f33","information_a4627dd3a38d"]
  derived_from: []
  supersedes: []
---

# Tesseract 图处理架构

Tesseract 是一种面向大规模图计算的近存处理架构。它把图分布在三维存储器的多个分区中，每个分区配一个核。遍历边 u → v 时，如果顶点 v 在另一个分区，u 所在的核可以发一条消息，请对方在本地更新 v。[Ahn 等，ISCA 2015，第 3 节](https://www.cs.cmu.edu/~18742/papers/Ahn2015.pdf)

## 顶点、地址和执行位置

主机分配顶点及邻接表时可以指定存储分区（vault）。主机看得到整片图存储空间，而分区内的核只能直接读写自己的 DRAM。分区底部的逻辑层放置核、缓存、存储控制器和网络接口。若一条边跨过分区，源核要指明目标核、要调用的函数地址及实参，网络把请求送到目标一侧。

这个边界影响[并行广度优先搜索](../information_9147be7884a3/index.md)的实现。沿着邻接表读边可以是连续访问，沿边找到的目标顶点却可能分散在许多分区。划分图时，除了平衡各核的边数，还要看目的顶点是否集中在少数几个接收队列里。[分区和消息通路，图 3](https://www.cs.cmu.edu/~18742/papers/Ahn2015.pdf)

![从 u 沿跨分区消息找到 v。展开 Q 的接收端，蓝色虚线表示可选的预取请求，橙线表示待执行的更新。](@asset/vault-call/structure.zh.html?instance=vault-call-structure)

## 同一个更新，两种调用

用一个入边计数的变体说明。目标 v 的计数起初是 7，源核刚合并出两次贡献，请目标加 2。若源核下一步要用更新后的数值，可以用阻塞调用 get，让远端函数加完后返回 9。若只关心整轮结束时的计数，就可以用不返回数值的 put。

![把增量改成 4，跟踪消息进入目标核后的去向。put 示例中的队列尚未满，在屏障处批量处理。](@asset/vault-call/trace.zh.html?instance=vault-call)

get 发出后，源核等待返回。目标核以中断方式执行函数，一次远程调用不会被另一次远程调用抢占。对 put，源核发完就能继续工作，目标核可以把请求放进消息队列，等队列满或抵达屏障时一起执行。屏障完成保证此前的非阻塞调用结果可见。[远程调用与编程接口，第 3.2、3.4 节](https://www.cs.cmu.edu/~18742/papers/Ahn2015.pdf)

设源核发出 put 后立即准备下一条边。此时它可以确定请求已经发出，却无法据此断定 v 已经变成 9。如果另一条边也向 v 加 1，两次更新都完成后结果为 10。若每条边改成覆盖写，先写 2 再写 1 和相反次序就会留下不同结果。调用不会互相抢占，并不能替程序选定跨核消息的到达顺序。

## 到达和执行之间还能做什么

Tesseract 的列表预取器利用程序给出的遍历区间和步幅提示，适合顺序扫描邻接表。消息触发的预取器处理另一端的随机访问。put 可以附带一个预取地址，请求入队后就能为将来的函数读取目标数据。队列等待给预取留出时间。旧计数先进入专用预取缓冲区，等目标核使用它时才做加法。就绪消息数超过阈值时，接收端还可以提前处理这一批就绪请求。[预取机制与图 4](https://www.cs.cmu.edu/~18742/papers/Ahn2015.pdf)

同样在三维存储附近执行操作，[TETRIS](../information_dcaa735f7e61/index.md)为部分和安排专门的加法通路，Tesseract 则把更新表示为由目标核执行的函数。两者都需要知道数据放在哪里，分别以存储命令和函数实参表达这次工作。
