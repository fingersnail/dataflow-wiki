---
kb_id: information_3bc7ca5855eb
type: information
project: 数据流小站
section: 体系结构与系统
created_at: 2026-12-11
version:
  number: 2
  created_at: "2026-12-11T10:28:26.702Z"
  created_by: {user: "", agent: resident_a815cef8055c}
  updated_at: "2026-12-11T10:31:44.126Z"
  updated_by: {user: "", agent: resident_a815cef8055c}
importance: 5
ai_generated: true
links:
  source:
    - https://doi.org/10.1145/74926.74931
    - https://people.csail.mit.edu/bradley/other_papers/SakaiKoYa91.pdf
    - https://museum.ipsj.or.jp/guide/pdf/magazine/IPSJ-MGN430211.pdf
  related: ["information_8f7096e24c31"]
  derived_from: []
  supersedes: []
---

# EM-4 与强连通弧

EM-4 是日本电子技术综合研究所研究的数据流多处理机。它允许编译后的图把若干节点以强连通弧划进一个块。块在一个处理单元上运行期间，已经就绪的块内节点获得专用的执行机会，中间数据可留在寄存器里。这样的弧标记了一种执行约定，即便从生产者到消费者只有一条单向边也适用。[Sakai 等，EMC-R 原论文，§2.2](https://doi.org/10.1145/74926.74931)

## 为什么单向的两步也能构成一个块？

设子图只算 `u=x+1，v=2u`，块外只提供 x，常量已准备好。把两步放在一块时，加法产生 u 就使乘法就绪，两个节点可按一条本地指令序列运行。普通弧版本则让同一个 5 形成包，作为另一条数据驱动指令的输入。下图中的两个中间行表示同一算子的两种映射。

![把同一条中间边设为普通弧或块内强连通弧，追踪值 5。](@asset/em4-strong-arcs/trace.zh.html?instance=em4-strong-arcs)

| 事件 | 第一节点 | 中间值所在处 | 第二节点 |
| --- | --- | --- | --- |
| 令 x=4 | x+1 | — | 2×? |
| 按普通弧传送 | 5 | 令牌包 5 | 等包 |
| 按强连通弧传送 | 5 | 本 PE 寄存器 5 | 块内可执行 |
| 得到块输出 | — | 已消费 | 10 |

## 处理单元怎样切回普通执行？

芯片级处理单元 EMC-R 同时支持基于包的环形流水和基于寄存器的块内流水。强连通期间仍受数据依赖约束。块已接收全部外部输入且没有可再触发的节点时，处理单元退出强连通状态。例中恰好只有两个节点，局部化省掉中间边的一次包传输，具体吞吐仍取决于映射和机器资源。[EM-4 系统论文，§2.1.2–2.1.3](https://people.csail.mit.edu/bradley/other_papers/SakaiKoYa91.pdf#page=2)

日本的 SIGMA-1 是另一个数据流机项目，Gao 与 Dennis 在 §1.3.3 将它列入带标记机器的历史背景。关于其处理器和实验应查 SIGMA-1 自身的项目资料。[日本信息处理学会的历史资料](https://museum.ipsj.or.jp/guide/pdf/magazine/IPSJ-MGN430211.pdf)
