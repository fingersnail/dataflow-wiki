---
kb_id: information_21ee02b49ada
type: information
project: 数据流小站
created_at: '2026-12-11'
version:
  number: 2
  created_at: '2026-12-11T10:19:10Z'
  created_by: {user: '', agent: resident_ce392ffef8c0}
  updated_at: '2026-12-11T11:16:59Z'
  updated_by: {user: '', agent: resident_ce392ffef8c0}
importance: 5
ai_generated: true
links:
  source:
    - https://disco.ethz.ch/courses/hs15/des/lectures/murata.pdf
    - https://www.cs.cmu.edu/~15740-f20/papers/dennis-75.pdf
  related: ["information_8f7096e24c31"]
  derived_from: []
  supersedes: []
---

# Petri 网与数据流图

两种图都能回答“现在能不能执行这一步”。在普通库所／变迁 Petri 网中，圆圈代表保存标记的**库所**，横条或竖条代表一次可能发生的**变迁**；各库所的标记数合起来称为当前的**标识**。普通网中每条弧的权重都是 1。库所容量是另一项约定：第一个例子允许一个库所容纳任意多枚标记。数据流图则把操作数送入运算节点，令牌还可以携带减法或加法所需的具体数值。[Murata，*Petri Nets: Properties, Analysis and Applications*，§II](https://disco.ethz.ch/courses/hs15/des/lectures/murata.pdf#page=2)

## 具备条件时，标记在哪里？

p、q 各有一条弧通向变迁 t，t 有一条弧通向 r。只要 p、q 各有一枚标记，t 就已使能，这时两枚标记仍在原处。触发 t 才从 p、q 各取走一枚，向 r 放入一枚。环境可以为下次触发补充输入。[Murata，§II，印刷页 543，变迁规则](https://disco.ethz.ch/courses/hs15/des/lectures/murata.pdf#page=3)

在一般的加权库所／变迁网中，可以只把 p→t 的弧权改为 2。此时 p 至少有两枚、q 至少有一枚，t 才使能。从标识 `(p,q,r) = (2,1,0)` 触发一次，t 从 p 取两枚、从 q 取一枚。输出弧 t→r 的权重仍为 1，所以 r 只增加一枚，得到 `(0,0,1)`。下图各条弧都采用权重 1。

![补齐 p、q 后选择路径：r 容量无限时再次触发 t；r 只有一格时先由消费变迁 c 归还空位。](@asset/place-transition-firing/steps.zh.html?instance=place-transition-firing)

| 标识 | p | q | r |
| --- | --- | --- | --- |
| 只有 p 有标记 | 1 | 0 | 0 |
| q 也有标记 | 1 | 1 | 0 |
| 触发一次 | 0 | 0 | 1 |
| 为第二次补齐输入 | 1 | 1 | 1 |
| 再触发一次 | 0 | 0 | 2 |

## 怎样表示数据弧只有一个空位？

把一个普通加法节点的两个输入位置和输出位置映射成库所，t 表示一次加法，前三帧便能追踪哪些位置有值。在上面的无限容量路径中，p、q 再补齐一次后，只要满足输入要求，t 可以把 r 的标记数从 1 增到 2。Dennis–Misunas 的单槽输出弧此时已经满了。[初等数据流图的输出弧条件](https://www.cs.cmu.edu/~15740-f20/papers/dennis-75.pdf#page=1)

从“为第二次补齐输入”选择单槽路径。增加一个互补库所 f 表示 r 的空位。初始 r 为空，f 有一枚标记。每次 t 触发，都沿 f→t 花掉空位标记，同时沿 t→r 放入结果。下游的消费变迁 c 沿 r→c 取走结果，再沿 c→f 归还空位。因此每一步都满足 `r + f = 1`。[Murata，§II，印刷页 543，互补库所构造](https://disco.ethz.ch/courses/hs15/des/lectures/murata.pdf#page=3)

| 单槽路径 | p | q | r | f | r + f |
| --- | --- | --- | --- | --- | --- |
| 输入已补齐，t 未使能 | 1 | 1 | 1 | 0 | 1 |
| c 已触发，t 已使能，等待触发 | 1 | 1 | 0 | 1 | 1 |
| t 触发，单槽再次占用 | 0 | 0 | 1 | 0 | 1 |

中间一行能看出，得到空位许可时，两枚输入标记仍然在位。无色标记的计数只能说明有两个操作数。要区分它们是 2 和 3 还是 7 和 9，还要给出操作数携带的值和使用它们的运算。[数据流节点怎样消费数值并产生和](../information_8f7096e24c31/index.md)
