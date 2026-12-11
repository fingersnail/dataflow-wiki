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

EM-4 是日本电子技术综合研究所研制的数据流多处理机。普通弧把结果作为带目的地址的令牌包送给后继。用强连通弧划出的块在一个处理单元（processing element，PE）上执行，中间结果可以留在该 PE 的寄存器里。当块中的一个节点执行并沿强连通弧产生结果时，块取得这个 PE 的独占执行权。节点的每条输入弧都有令牌时，它才就绪；独占期间 PE 只能执行这个块中的就绪节点。即使加法和乘法同在块内，乘法仍要等加法的结果。生产者到消费者的一条单向边就可以是强连通弧，无须再画一条返回边。[Sakai 等，An Architecture of a Dataflow Single Chip Processor，§2.2、图 1](https://web.archive.org/web/20240416192600id_/https://course.ece.cmu.edu/~ece742/f12/lib/exe/fetch.php?media=sakai_dataflow89.pdf#page=2)

[独立图文页（含静态机制图和分步示例）](index.html)

![同一处理单元有两条交付路径。跟踪普通包与块内寄存器值分别经过哪些级。](@asset/em4-strong-arcs/wiring.zh.svg)

 [Sakai et al. 1989 §2.2; Sakai et al. 1991 §2.1.4 Fig. 2](https://web.archive.org/web/20240416192600id_/https://course.ece.cmu.edu/~ece742/f12/lib/exe/fetch.php?media=sakai_dataflow89.pdf#page=2) · [原文](https://people.csail.mit.edu/bradley/other_papers/SakaiKoYa91.pdf#page=3)

## 同一条边上的 5 走哪条路？

A 计算 u = x + 1，B 计算 2 × u。令 x = 4，常量 1 和 2 已就绪。两种映射共用这个起点。普通弧把 A 的结果 5 和 B 的目的地址装进包，包尚在途时 B 只有 2。块内弧把 5 留在本 PE 的寄存器，B 可以就地读它。图中可改变边的映射，也可将乘数换成迟到的外部输入。每次选择都从 x = 4 推演。

![在普通包与块内寄存器之间切换，再改变乘数到达的时机。](@asset/em4-strong-arcs/trace.zh.html?instance=em4-strong-arcs)

| u 的交付 | A 刚算出 5 | B 何时就绪 | 乘法完成后 |
| --- | --- | --- | --- |
| 普通弧 | 目的为 B 的包携带 5，在途时 B 只有常量 2 | 包到达，B 同时有 5 和 2 | B 输出 10。这个 PE 全程普通执行 |
| 强连通弧 | A 把 5 写入同一 PE 的寄存器，块独占 PE | 寄存器中的 5 和常量 2 均可读 | B 读出 5，输出 10。外部输入已齐且块内再无就绪节点，PE 解除独占 |

## 外部乘数迟到时，谁还能使用这个 PE？

将 B 改成 v = y × u，设同一 PE 上另有一个已就绪的块外节点 D。只有执行 A 所需的 x = 4 先到，常量 1 已备妥。按下表自上而下读取同一次强连通块执行。

| 事件 | B 的输入与输出 | 此刻 PE 可执行谁？ |
| --- | --- | --- |
| A 执行，寄存器写入 u = 5，外部 y 在途 | B 缺 y，输出空 | 块内没有就绪节点，D 也须等。缺少外部令牌，块继续占用 PE |
| y = 3 到达 | B 可读 5 与 3，输出仍空 | 只有块内 B 可执行。即使外部输入已齐，B 就绪也使退出条件尚未满足 |
| B 从寄存器取 5 并乘以 3 | v = 15 | 外部输入均已到，块内工作耗尽。独占解除，D 重新有资格执行 |

将同一依赖映射为普通弧时，B 也要等 y 和 u 两者到齐，但在 B 等待期间，PE 可以执行已就绪的 D。这个差别来自块的调度规则。 [Sakai 等，Architectural Design of a Parallel Supercomputer EM-5，§2.1.2](https://people.csail.mit.edu/bradley/other_papers/SakaiKoYa91.pdf#page=2)

### 普通包怎样找到等待的操作数？

EMC-R 的普通环形流水线接收包。直接匹配利用地址访问操作数段中的等待位置：缺少配对操作数时保存先到的值；伙伴已到时把操作数交给执行单元。对于适合组成强连通块的这条边，寄存器交付省去了中间包经过这条通路的开销。[Architectural Design of a Parallel Supercomputer EM-5，§2.1.3，图 1](https://people.csail.mit.edu/bradley/other_papers/SakaiKoYa91.pdf#page=2)

在 EMC-R 芯片中，普通包走链接、匹配、取指译码和执行四级流水线。块内寄存器路径与它共用后两级。因此将 u 留在寄存器里，省去的是这条中间边的包处理，乘法本身仍要取指并执行。 [Architectural Design of a Parallel Supercomputer EM-5，§2.1.4、图 2](https://people.csail.mit.edu/bradley/other_papers/SakaiKoYa91.pdf#page=3)

### 为什么不能把整个程序合成一块？

块内节点独占本处理元件的执行机会。把串行链放在一起可以利用局部值；把原本可在不同处理元件并行的支路也放进同一块，可能增加等待。分块还需要能提供局部寄存器，外部输入要通过普通机制抵达。下面人为限定每块最多含几个算子，把交替加一、乘二的链连续切分。假设没有外部旁路使用中间值，也不发生寄存器溢出。实验只计**链内跨块边**，不计最初输入和最终输出，因此不能把省下的包数直接当作加速比。

![改变块长度，追踪寄存器边与包边](@asset/em4-strong-arcs/experiment.zh.html?instance=em4-strong-arcs-lab)

无脚本读数：x=4 经六个算子得到 5、10、11、22、23、46。每个算子单独成块要传五个中间包；三算子成块时仅在 11 处跨块传包一次，最后仍输出 46。

## SIGMA-1 与 EM-4 的历史联系

平木敬记载，电子技术综合研究所的 SIGMA-1 采用带标记令牌的动态数据流模型，128 处理器系统于 1988 年开始运行。EM-4 的强连通弧针对的是另一个具体问题，即怎样在保留数据依赖的同时，让一组节点独占一个 PE 并经寄存器传值。[平木敬，IPSJ 历史记录，第 1–2 页](https://museum.ipsj.or.jp/guide/pdf/magazine/IPSJ-MGN430211.pdf)
