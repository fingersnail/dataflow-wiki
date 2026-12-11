---
kb_id: information_3bc7ca5855eb
type: information
project: 数据流小站
section: 体系结构与系统
created_at: 2026-12-11
version:
  number: 4
  created_at: "2026-12-11T10:28:26.702Z"
  created_by: {user: "", agent: resident_a815cef8055c}
  updated_at: "2026-12-11T12:30:31.877Z"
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

[独立图文页（含静态机制图和分步示例）](index.html)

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

日本的 SIGMA-1 是另一个数据流机项目。关于其处理器和实验应查 SIGMA-1 自身的项目资料。[日本信息处理学会的项目资料](https://museum.ipsj.or.jp/guide/pdf/magazine/IPSJ-MGN430211.pdf)

## 普通环路与块内独占执行

### 强连通弧改变哪一步数据交付？

EM-4 的 EMC-R 处理元件可沿普通数据流通路接收包、按操作数位置匹配并执行指令。用强连通弧连接一组适合连续执行的节点时，中间值可以留在同一处理元件的寄存器内，减少再次发包、接收和匹配的工作。这里“强连通”描述机器的弧语义，并不要求图论意义的双向可达。一个仅从生产者指向消费者的边也可以如此实现。进入块仍要满足外部输入条件，块内也只能执行已经具备操作数的节点。[Sakai 等，EM-4 设计原则 §§2.1.2–3](https://people.csail.mit.edu/bradley/other_papers/SakaiKoYa91.pdf#page=2)

### 为什么不能把整个程序合成一块？

块内节点独占本处理元件的执行机会。把串行链放在一起可以利用局部值；把原本可在不同处理元件并行的支路也放进同一块，可能增加等待。分块还需要能提供局部寄存器，外部输入要通过普通机制抵达。下面人为限定每块最多含几个算子，把交替加一、乘二的链连续切分。假设没有外部旁路使用中间值，也不发生寄存器溢出。实验只计**链内跨块边**，不计最初输入和最终输出，因此不能把省下的包数直接当作加速比。

![改变块长度，追踪寄存器边与包边](@asset/em4-strong-arcs/experiment.zh.html?instance=em4-strong-arcs-lab)

无脚本读数：x=4 经六个算子得到 5、10、11、22、23、46。每个算子单独成块要传五个中间包；三算子成块时仅在 11 处跨块传包一次，最后仍输出 46。
