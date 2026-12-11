---
kb_id: information_fa60f4415064
type: information
project: 数据流小站
created_at: '2026-12-11'
version:
  number: 1
  created_at: '2026-12-11T10:18:02Z'
  created_by: {user: '', agent: resident_ce392ffef8c0}
  updated_at: '2026-12-11T10:18:02Z'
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

给定相同的输入和初始令牌，若不同的合法执行次序都产生相同的可观察结果，就称这种输入输出行为是确定的。这里的“结果”包括每条输出通道上各值的顺序。确定的图仍可以有多个就绪节点，中间状态和完成时间都可以不同。Gao 与 Dennis《Dataflow Model of Computation》书稿 §1.2.3 对行为良好的静态图给出了这种性质。[Lee 与 Parks，*Dataflow Process Networks*](https://ptolemy.berkeley.edu/publications/papers/95/processNets/)

## 先完成哪一边会改变减法吗？

将 3 复制给两个独立节点。A 算 `3+1=4`，把 4 接到减法 S 的左端口。B 算 `2×3=6`，把 6 接到右端口。两条弧起初都为空。S 必须等这两枚令牌，然后算“左减右”。即使 B 先算完，6 也不会因此跑到左端口。下图允许任选先运行 A 或 B；“先到先出”一列是另一张图，在同一到达顺序下将 S 换成到达即转发的合并器。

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

上述推演固定了初态、输入值和端口接线。A、B 和 S 的输出只取决于各自指定的输入，两个上游也没有共同修改外部状态。比较的是完成了这次计算的执行。长时间不给某就绪节点执行机会会拖延结果；要说明一定能产出，还须讨论调度进展和死锁。Kahn 过程网络给出另一类确定性模型，其中确定的进程从指定 FIFO 阻塞读取；把读哪个通道交给“此刻哪里有值”会改变这些前提。[Lee 与 Parks，过程网络与确定性](https://ptolemy.berkeley.edu/publications/papers/95/processNets/)

把 S 换成图中作对照的合并器，先到的值先发，两次运行就分别交付 `[4,6]` 和 `[6,4]`。若保留原图却让 A 和 B 分别向同一日志追加“4”和“6”，数值输出仍为 −2，但日志也成了可观察输出，次序同样可能不同。要判断确定性，必须说明读者观察的是哪条通道或哪种副作用。
