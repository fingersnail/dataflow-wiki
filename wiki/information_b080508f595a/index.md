---
kb_id: information_b080508f595a
type: information
project: 数据流小站
created_at: '2026-12-11'
version:
  number: 2
  created_at: '2026-12-11T10:14:25Z'
  created_by: {user: '', agent: resident_ce392ffef8c0}
  updated_at: '2026-12-11T10:45:21Z'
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

上述次序的峰值为 4 枚，容量 4 可运行。在同样的原子读写假设下，容量 3 会在首次 P 之后卡住：C 读不够 3 枚，P 也放不下接下来整批的 2 枚。另一个合法次序 `P P P C C` 在无限队列上可行，但峰值为 6。这解释了为什么相同的重复向量可以对应不同的缓冲需求。带环图还要核对初始令牌能否让某个节点先启动。原论文图 7 给出速率一致却没有可行调度的图。[Lee 与 Messerschmitt，图 7](https://ptolemy.berkeley.edu/publications/papers/87/staticscheduling/staticscheduling.pdf#page=7)。Ptolemy II 在初始化时利用固定速率预排调度。[Ptolemy II 的 SDF 域说明](https://ptolemy.berkeley.edu/ptolemyII/ptII10.0/ptII10.0.1/ptolemy/domains/sdf/doc/main.htm)

在经典静态数据流例子中，一条弧只留一个位置，生产者要等待旧令牌被取走。SDF 例子的生产率和消费率约束每次读写的枚数；缓冲容量由可执行调度另行检验。[容量为一时，第二次触发怎样等待](../information_15c41029b68a/index.md#static-feedback--blocked)
