---
kb_id: information_21ee02b49ada
type: information
project: 数据流小站
created_at: '2026-12-11'
version:
  number: 1
  created_at: '2026-12-11T10:19:10Z'
  created_by: {user: '', agent: resident_ce392ffef8c0}
  updated_at: '2026-12-11T10:19:10Z'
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

两种图都能回答“现在能不能执行这一步”。在普通库所／变迁 Petri 网中，圆圈代表保存标记的**库所**，横条或竖条代表一次可能发生的**变迁**；各库所的标记数合起来称为当前的**标识**。数据流图则把操作数送入运算节点，令牌还可以携带减法或加法所需的具体数值。[Murata，*Petri Nets: Properties, Analysis and Applications*，§II](https://disco.ethz.ch/courses/hs15/des/lectures/murata.pdf#page=2)

## 具备条件时，标记在哪里？

设变迁 t 从 p、q 各连入一条弧，向 r 连出一条弧。弧权均为 1，库所容量无限。t 能触发的条件是 p 和 q 各至少有一枚标记；若输入弧权为 2，对应库所便至少需要两枚。使能时可以先停下来观察。真正触发的一步才按弧权移走输入标记、添加输出标记。图中的补充输入由环境执行。[Murata，§II-A，变迁规则](https://disco.ethz.ch/courses/hs15/des/lectures/murata.pdf#page=3)

![先给 q 放入标记，再触发 t。补充输入后，查看第二次触发使 r 增至多少。](@asset/place-transition-firing/steps.zh.html?instance=place-transition-firing)

| 标识 | p | q | r |
| --- | --- | --- | --- |
| 只有 p 有标记 | 1 | 0 | 0 |
| q 也有标记 | 1 | 1 | 0 |
| 触发一次 | 0 | 0 | 1 |
| 为第二次补齐输入 | 1 | 1 | 1 |
| 再触发一次 | 0 | 0 | 2 |

## 怎样表示数据弧只有一个空位？

把一个普通加法节点的两个输入位置和输出位置映射成库所，t 表示一次加法，前三帧便能追踪哪些位置有值。但在普通网里，p、q 再补齐一次后，只要满足输入要求，t 可以把 r 的标记数从 1 增到 2。Dennis–Misunas 的单槽输出弧此时已经满了。[初等数据流图的输出弧条件](https://www.cs.cmu.edu/~15740-f20/papers/dennis-75.pdf#page=1)

若要让这个网也遵守 r 的容量 1，可以增加一个表示 r 空位的库所 f。初始 r 为空、f 有一枚。把 f 连到 t 的输入，让生产一次同时花掉这枚空位标记；让下游的消费变迁从 r 取走一枚并向 f 还一枚。于是始终有 `r + f = 1`，第四帧即使 p、q 都有标记，t 仍会等 f。即便如此，无色标记的计数只能说明有两个操作数，不能区分它们是 2 和 3 还是 7 和 9。要得出数值结果，还要为令牌和运算另行定义值语义。[数据流节点怎样消费数值并产生和](../information_8f7096e24c31/index.md)
