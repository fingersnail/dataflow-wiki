---
kb_id: information_15c41029b68a
type: information
project: 数据流小站
created_at: '2026-12-11'
version:
  number: 3
  created_at: '2026-12-11T10:10:43Z'
  created_by: {user: '', agent: resident_ce392ffef8c0}
  updated_at: '2026-12-11T12:10:44Z'
  updated_by: {user: '', agent: resident_ce392ffef8c0}
importance: 5
ai_generated: true
links:
  source:
    - https://www.cs.cmu.edu/~15740-f20/papers/dennis-75.pdf
    - https://www.cs.tufts.edu/comp/150CMP/papers/dataflow-johnston-acm04.pdf
  related: ["information_8f7096e24c31","paper_d16ca2df2517"]
  derived_from: []
  supersedes: []
---

# 静态数据流模型

在经典静态数据流模型中，节点之间的有向弧规定了传值方向，每条弧只有一个位置，可放一枚携带数值的令牌。如果上一次加法的和还留在输出弧上，即使下一对操作数都到了，加法节点也要等待。谁先腾出空位，取决于下游何时消耗旧令牌。[Dennis 与 Misunas，初等处理器的触发规则，印刷页 126](https://www.cs.cmu.edu/~15740-f20/papers/dennis-75.pdf#page=1)

## 同一个节点怎样连续做两次加法？

先看一次加法如何区分输入到齐和结果产生。[《数据流架构》的就绪帧](../information_8f7096e24c31/index.md#fig--asset-addition-firing-states-html--ready)

这里让同一节点 P 累加两个依次到达的数 2、3。P 消耗新输入 `x` 和上次的和 `v`，把新和各复制一份到输出弧 `r` 和 `y`。中继节点 R 取走 `r` 上的值，沿回边 `v` 送还 P，供下一次加法使用。消费者 C 只从 `y` 取走结果。初始时在 `v` 上放 0，两条输出弧都空着。如果回边没有这枚初始令牌，P 和 R 都在等对方先产生值。

![让加法节点触发一次，沿回边送回令牌，再试着在 C 取走旧结果之前触发第二次。虚线 ACK（确认）箭头向 P 归还许可。](@asset/static-feedback/steps.zh.html?instance=static-feedback)

第一次触发后，R 可以先取走自己的 2 并回送，外部也可以送入 3。此时 P 已经有了下一次需要的 3 和 2，可是发往 C 的弧上仍有旧值 2。如果现在尝试触发 P，图中四个数据槽都保持原状。待 C 取走 2，P 才能把下一轮的 5 写到同一个位置。这个手算例子按普通算子的规则绘制，每次触发消耗所有必需输入，并向每条输出弧发一个令牌。条件门有各自的规则。[Dennis 与 Misunas，初等模型的触发条件，第 126 页](https://www.cs.cmu.edu/~15740-f20/papers/dennis-75.pdf#page=1)

## P 怎么知道远端的槽已经空了？

在图的抽象规则中，输入弧都有令牌、输出弧都为空，P 就具备触发条件。在一种机器实现中，消费者取走令牌时沿反方向发送**确认信号**，把该槽的使用许可还给生产者。P 发出结果时用掉许可，下一次须等每条输出弧的许可都已返回。[Johnston 等，反向确认弧，第 6–7 页](https://www.cs.tufts.edu/comp/150CMP/papers/dataflow-johnston-acm04.pdf#page=6)

图中实线回边携带参加加法的数值，虚线确认只报告 `y` 槽可再次使用。为单独观察这条确认，例中其余空位许可在相应槽腾空时立即可用。

| 快照 | x | 回边 v | 去 R 的 r | 去 C 的 y | P 收到的 y 空位许可 |
| --- | --- | --- | --- | --- | --- |
| 起点 · 输出有空位 | 2 | 0 | — | — | ✓ |
| 第一次触发 · 两份 2 | — | — | 2 | 2 | — |
| 下一对输入到了 | 3 | 2 | — | 2 | — |
| 尝试再次触发 P，受阻 | 3 | 2 | — | 2 | — |
| 槽已空 · 确认在途 | 3 | 2 | — | — | … |
| P 收到确认 · 可以再触发 | 3 | 2 | — | — | ✓ |
| 第二次触发 · 结果为 5 | — | — | 5 | 5 | — |

表中破折号表示空槽或没有许可，✓ 表示许可已在 P，省略号表示确认正在返回。对抽象图而言，C 消耗旧值就释放了弧；对这台使用确认的机器而言，P 还要等信号到达才知道可以写。确认返回后若 P 尚未获得运算资源，3 和 2 还会继续等待。固定的弧和槽位约束每次触发，也允许 R、C 在各自就绪时以不同顺序工作。
