---
kb_id: information_b080508f595a
type: information
project: 数据流小站
created_at: '2026-12-11'
version:
  number: 3
  created_at: '2026-12-11T10:14:25Z'
  created_by: {user: '', agent: resident_ce392ffef8c0}
  updated_at: '2026-12-11T11:03:46Z'
  updated_by: {user: '', agent: resident_ce392ffef8c0}
importance: 5
ai_generated: true
links:
  source:
    - https://ptolemy.berkeley.edu/publications/papers/87/synchdataflow/
    - https://ptolemy.berkeley.edu/publications/papers/87/staticscheduling/
    - https://ptolemy.berkeley.edu/ptolemyII/ptII10.0/ptII10.0.1/ptolemy/domains/sdf/doc/main.htm
  related: ["information_15c41029b68a"]
  derived_from: []
  supersedes: []
---

# 同步数据流（SDF）

同步数据流给每个节点的每个端口规定一次触发要产生或消耗多少枚令牌。编译器因此可以先算出各节点在一个周期内应执行多少次，再寻找可重复的触发次序。这里的“同步”描述可预知的令牌数量；各节点可以按不同频率工作。[Lee 与 Messerschmitt，*Synchronous Data Flow*](https://ptolemy.berkeley.edu/publications/papers/87/synchdataflow/)

## 为什么一个节点做三次，另一个只做两次？

设生产者 P 每次向一条先入先出（FIFO）通道写 2 枚，消费者 C 每次从队首取 3 枚。**重复向量**记录一个周期内各节点的触发次数。若 P 做 `p` 次、C 做 `c` 次，周期结束时队列要回到原来的占用，就必须有 `2p = 3c`。2 和 3 的最小正公倍数为 6，故最小正整数解是 `(p,c) = (3,2)`。这个等式只算总数，尚未检查某一步开始时有多少令牌可读。[Lee 与 Messerschmitt，*Static Scheduling of Synchronous Data Flow Programs for Digital Signal Processing*](https://ptolemy.berkeley.edu/publications/papers/87/staticscheduling/)

## 哪个次序能从空队列开始？

令 P 为有充足输入的源，C 的输出可随时被接收，各次触发按顺序完成。给 P 产生的令牌依次标 1 至 6，编号只为辨认先后。调度 `P P C P C` 中，第一次 P 完成时只有两枚，第二次 P 必须先于第一次 C。观察 C 取走第一组时留下的是哪一枚。

![逐次触发 P 或 C，读出 FIFO 队首和占用峰值。](@asset/sdf-two-three/steps.zh.html?instance=sdf-two-three)

| 动作 | 队首到队尾 | 占用（枚） |
| --- | --- | --- |
| 初始 | ∅ | 0 |
| P 第一次 | 1, 2 | 2 |
| P 第二次 | 1, 2, 3, 4 | 4 |
| C 第一次 | 4 | 1 |
| P 第三次 | 4, 5, 6 | 3 |
| C 第二次 | ∅ | 0 |
| 容量 3，P 后再次尝试任一节点 | 1, 2 | 2（停顿） |
| 容量 6，P P 后 | 1, 2, 3, 4 | 4 |
| 容量 6，再选 P | 1, 2, 3, 4, 5, 6 | 6 |
| 容量 6，第一次 C | 4, 5, 6 | 3 |
| 容量 6，第二次 C | ∅ | 0 |

容量为 4 时，`P P C P C` 的占用峰值是 4 枚。容量为 3 时，第一次 P 留下两枚令牌和一个空格。C 要取三枚，P 要用两个空格一次写入整批，再尝试任一节点，队列都停在 [1, 2]。把容量定为 6，两种调度都能运行。在 `P P` 后先选 C，峰值仍为 4；先选 P，六格就会占满，随后两次 C 将队列清空。两种次序都让 P 触发三次、C 触发两次。

对有回边的图，还要给出循环开始时队列里有什么。Lee 与 Messerschmitt 用弧上 *d* 个样本的延迟表示该 FIFO 起初已有 *d* 个样本，消费者可以在生产者第一次触发前取用。验证调度时，要在每次触发前检查各输入的令牌是否够用。环上初始样本太少，即使速率平衡，剩余节点也可能全在等输入。[延迟与初始占用，印刷页 27](https://ptolemy.berkeley.edu/publications/papers/87/staticscheduling/staticscheduling.pdf#page=4)；[节点可执行条件，印刷页 29–30](https://ptolemy.berkeley.edu/publications/papers/87/staticscheduling/staticscheduling.pdf#page=6)；[死锁实例，印刷页 30 图 7](https://ptolemy.berkeley.edu/publications/papers/87/staticscheduling/staticscheduling.pdf#page=7)。

Ptolemy II 利用固定速率，在初始化时为 SDF 图预排调度。[Ptolemy II 的 SDF 域说明](https://ptolemy.berkeley.edu/ptolemyII/ptII10.0/ptII10.0.1/ptolemy/domains/sdf/doc/main.htm)

在经典静态数据流例子中，一条弧只留一个位置，生产者要等待旧令牌被取走。SDF 例子的生产率和消费率约束每次读写的枚数；缓冲容量由可执行调度另行检验。[容量为一时，第二次触发怎样等待](../information_15c41029b68a/index.md#static-feedback--blocked)
