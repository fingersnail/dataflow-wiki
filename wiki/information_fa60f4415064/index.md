---
kb_id: information_fa60f4415064
type: information
project: 数据流小站
created_at: '2026-12-11'
version:
  number: 2
  created_at: '2026-12-11T10:18:02Z'
  created_by: {user: '', agent: resident_ce392ffef8c0}
  updated_at: '2026-12-11T11:11:36Z'
  updated_by: {user: '', agent: resident_ce392ffef8c0}
importance: 5
ai_generated: true
links:
  source:
    - https://ptolemy.berkeley.edu/publications/papers/95/processNets/
  related: []
  derived_from: []
  supersedes: []
---

# 数据流图的确定性

Gao 与 Dennis 在《Dataflow Model of Computation》§1.2.3（印刷页 30–31）把每组输入令牌恰好对应一组输出结果令牌的静态数据流图称为“行为良好”的图。固定输入、初始令牌和要观察的输出后，**确定性**问的是：无论按哪种合法次序完成计算，得到的结果是否相同？下例里，只要减法 S 完成，结果都是 −2。**活性**问的是：所需结果最终能否产生？如果调度器始终不给 B 执行机会，S 的右输入就一直为空。于是 S 一直没有输出，也就没有另一个减法结果可供比较。若观察的是一条输出流，还要比较这条通道上各值的先后顺序。

## 先完成哪一边会改变减法吗？

将 3 复制给两个独立节点。A 算 `3+1=4`，把 4 接到减法 S 的左端口。B 算 `2×3=6`，把 6 接到右端口。两条弧起初都为空。S 必须等这两枚令牌，然后算“左减右”。即使 B 先算完，6 也不会因此跑到左端口。可以选择先运行 A 或 B。“合并器输出序列”一列对应另一张图，其中 S 换成了合并器。两条输入都是先进先出（FIFO）通道，每条通道都按写入的先后顺序交付自己的值。合并器还要在两条通道之间作选择：哪个值先到，就先转发哪个。若 B 的 6 先到，A 的 4 后到，输出就是 `[6,4]`，两条输入通道各自的顺序仍得到保持。[Lee 与 Parks，图 1 及非确定性合并器，PDF 第 8–9 页](https://ptolemy.berkeley.edu/publications/papers/95/processNets/proceedings.pdf#page=9)

![选一个就绪节点先运行，比较固定端口的减法与按到达顺序输出的合并器。](@asset/determinacy-orders/steps.zh.html?instance=determinacy-orders)

| 步骤 | S 左 | S 右 | S 输出 | 合并器输出序列 |
| --- | --- | --- | --- | --- |
| 复制输入 3 | — | — | — | ∅ |
| 先运行 A | 4 | — | — | 4 |
| 再运行 B | 4 | 6 | — | 4, 6 |
| A→B→S | — | — | −2 | 4, 6 |
| 先运行 B | — | 6 | — | 6 |
| 再运行 A | 4 | 6 | — | 6, 4 |
| B→A→S | — | — | −2 | 6, 4 |

## 结论依赖哪些条件？

上述推演固定了初态、输入值和端口接线。A、B 和 S 的输出只取决于各自指定的输入，两个上游也没有共同修改外部状态。B 已就绪却一直得不到调度时，给 B 一次执行机会就能让 S 收到右值。死锁则是另一种停顿：剩余节点等待的条件都无法由它们满足。论证活性时，这两种情况都要考虑。

在抽象的 Kahn 过程网络中，每条单向 FIFO 的容量无界。进程向指定的空通道请求读取时，必须等到该通道有值；写入者可以直接追加，无需等待空位。本例的合并器需要探测哪条输入当前有值，再选它读取。Kahn 的阻塞读规则排除了这种探测。[Lee 与 Parks，§2.1](https://ptolemy.berkeley.edu/publications/papers/95/processNets/proceedings.pdf#page=4)；[合并器例子，PDF 第 9 页](https://ptolemy.berkeley.edu/publications/papers/95/processNets/proceedings.pdf#page=9)。

若保留原图，又让 A 和 B 分别向同一日志追加“4”和“6”，数值输出仍为 −2，但日志也成了可观察输出，次序同样可能不同。要判断确定性，必须说明读者观察的是哪条通道或哪种副作用。
