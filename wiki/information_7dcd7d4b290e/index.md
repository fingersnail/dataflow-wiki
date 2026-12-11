---
kb_id: information_7dcd7d4b290e
type: information
project: 数据流小站
created_at: '2026-12-11'
version:
  number: 3
  created_at: '2026-12-11T10:13:23Z'
  created_by: {user: '', agent: resident_ce392ffef8c0}
  updated_at: '2026-12-11T12:17:42Z'
  updated_by: {user: '', agent: resident_ce392ffef8c0}
importance: 5
ai_generated: true
links:
  source:
    - https://publications.csail.mit.edu/lcs/pubs/pdf/MIT-LCS-TR-370.pdf
  related: ["information_15c41029b68a", "information_8ea078700523", "information_685084a79cbf"]
  derived_from: []
  supersedes: []
---

# 带标记令牌的数据流

同一个函数被调用两次，两次计算可以共用图上的一个减法节点。**标记**让节点认出每枚令牌属于哪一次计算。如果调用 A 的左输入与调用 B 的右输入先到，它们虽然恰好占据左右两个端口，也要分别等自己的另一半。[Kenneth R. Traub，MIT/LCS/TR-370，§5.1，第 56–57 页](https://publications.csail.mit.edu/lcs/pubs/pdf/MIT-LCS-TR-370.pdf#page=56)

## 动态实例与匹配键

一条连线可以把多个调用的值送往同一条代码。机器先按目的指令找到要执行的操作，再用上下文与迭代信息区分这条操作的动态实例。二元减法还要区分端口位置；即便标签相等，两枚左操作数也不能开始减法。目的、实例和位置共同决定一个值可以和谁配对。[Traub，§5.1](https://publications.csail.mit.edu/lcs/pubs/pdf/MIT-LCS-TR-370.pdf#page=56)

## 等待空间的分配与回收

当某实例只有左值时，等待表必须同时保存值、归属和缺少的端口。配对成功才可释放表项。若连续八个调用都先送左值，就需要保存八个孤立操作数；每完成一对，至多收回一个实例的位置。标签解决归属，容量不足仍需要限制并发或回压。实验固定目的指令与迭代号，只改变调用号；同一实例的同一端口已有值时保留原值。

![匹配存储：把操作数送给不同调用](@asset/call-token-pairing/lab.zh.html?instance=call-token-pairing-lab)

给调用 1 左端送 10，再给调用 2 右端送 7。按端口会立即算 3，按标签则有两项在等。给调用 1 右端送 1，它产生 9 并释放自己的表项；调用 2 的右值仍在。

## 哪两枚令牌可以配对？

设函数为 `f(left, right) = left − right`。调用 A 要算 `10 − 1`，调用 B 要算 `20 − 7`。两次调用走同一条指令 S，都在第 0 次迭代。每枚令牌带着值、目标端口以及标记。在 Traub 的简化格式中，标记包括调用上下文、迭代编号和目标指令在代码块内的偏移。端口位置另有字段，决定减法中谁是被减数。对于这条双输入指令，要找标记相同、分别占据所需左右端口的一对。[Traub，第 57 页字段图](https://publications.csail.mit.edu/lcs/pubs/pdf/MIT-LCS-TR-370.pdf#page=57)

L 表示左输入，R 表示右输入，例如 L10 表示送到左端的 10。第一列状态只按端口配对；后两列分别记录按标记配对时调用 A 和 B 的状态。

![依次送入四枚令牌，比较只看端口的结果与分别保留 A、B 操作数的结果。](@asset/call-token-pairing/steps.zh.html?instance=call-token-pairing)

| 到达事件 | 只看端口 | 调用 A | 调用 B |
| --- | --- | --- | --- |
| 尚无输入 | — | — | — |
| A 左 10 | L10 | 10 / — | — / — |
| B 右 7 | 10−7 = 3 | 10 / — | — / 7 |
| A 右 1 | R1 | 10−1 = 9 | — / 7 |
| B 左 20 | 20−1 = 19 | 已完成 9 | 20−7 = 13 |

斜线两侧为尚在等候的左、右值，等式表示配对后立即完成的运算。为了让规则的差别可见，两种匹配规则按相同顺序接收四枚令牌，都假定配对成功即可执行。只看端口的反例在第二步就消耗了不属于同一调用的值；随后再来正确的伙伴也无法补救。按标记配对时，消费 A 的一对只清空 A 的等待位置，B 的 7 可以继续等 20。

## 与单槽静态图有什么关系？

经典静态图用弧的容量约束同一位置上同时在途的值。若把两次调用隔开或为它们复制子图，也能避免误配。本例刻意允许两个调用同时在同一节点等候，所以需要区分实例。真实机器还须决定在哪里保存未配对的令牌，以及等候空间满了怎样处理；标记给出判定规则，存放和查找方式属于机器设计。[单槽输出被占用时的静态加法](../information_15c41029b68a/index.md#static-feedback--blocked)

[Monsoon 的操作数存储](../information_8ea078700523/index.md)和 [MIT 带标记令牌机器](../information_685084a79cbf/index.md)分别展示两台机器把等待配对的值存在哪里。
