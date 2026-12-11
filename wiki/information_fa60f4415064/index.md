---
kb_id: information_fa60f4415064
type: information
project: 数据流小站
created_at: '2026-12-11'
version:
  number: 3
  created_at: '2026-12-11T10:18:02Z'
  created_by: {user: '', agent: resident_ce392ffef8c0}
  updated_at: '2026-12-11T12:18:18Z'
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

固定输入、初始令牌和要观察的输出后，**确定性**问的是：无论按哪种合法次序完成计算，得到的结果是否相同？下例里，只要减法 S 完成，结果都是 −2。**活性**问的是：所需结果最终能否产生？如果调度器始终不给 B 执行机会，S 的右输入就一直为空。于是 S 一直没有输出，也就没有另一个减法结果可供比较。若观察的是一条输出流，还要比较这条通道上各值的先后顺序。

## 观察边界：数值、通道历史和副作用

要比较两次运行，先指定观察边界。单个端口上的历史包含数值和它们在该端口的先后；两个独立端口还没有共同的先后记录。把两个写者接入一个可观察的日志，相当于增加了一个会记录竞争结果的输出。即使每条边都遵守先进先出，把哪条边先读留给当前到达时序，也会改变对外行为。[Lee 与 Parks，§2.2](https://ptolemy.berkeley.edu/publications/papers/95/processNets/proceedings.pdf#page=9)

## 用相等值检验反例的边界

对输入 x，A 输出 x+1，B 输出 2x，固定端口减法得到 1−x。归并器有两种可能次序，但只有在 x+1 与 2x 不同时，观察者才看得出差别。把输入改为 1，两条路径都给出 2；一次观察不到差别不足以证明对所有输入确定。若只运行 A，一直不选已就绪的 B，则减法不会交付任何数值。

![调度两个生产者，选择观察对象](@asset/determinacy-orders/lab.zh.html?instance=determinacy-orders-lab)

输入 3，按 B、A、S 调度，归并输出 6、4，减法得 −2。重新复制 3 后按 A、B、S，归并输出 4、6，减法仍得 −2。输入 1 时，两种归并序列均为 2、2。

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
