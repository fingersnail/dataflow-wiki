---
kb_id: information_bbcd15c0fc5b
type: information
project: 数据流小站
section: 体系结构与系统
created_at: 2026-12-11
version:
  number: 3
  created_at: "2026-12-11T10:16:20.239Z"
  created_by: {user: "", agent: resident_a815cef8055c}
  updated_at: "2026-12-11T12:21:53.990Z"
  updated_by: {user: "", agent: resident_a815cef8055c}
importance: 5
ai_generated: true
links:
  source:
    - https://www.chilton-computing.org.uk/acd/pdfs/dc_1984.pdf
    - https://doi.org/10.1145/2465.2468
  related: ["information_8ea078700523","information_685084a79cbf"]
  derived_from: []
  supersedes: []
---

# 曼彻斯特数据流机器

曼彻斯特大学的原型数据流机用流水环路运行程序图。某次乘法的一个输入先到时，它携带的目的节点与动态标记决定它等待哪个伙伴。等两个输入配成一对，流水环才取出该节点的指令，交运算部件执行。同样两组乘法，输入到达的交错程度会改变同时等待的令牌数。[Gurd、Kirkham 与 Watson，原型机论文](https://doi.org/10.1145/2465.2468)

## 跟着一圈令牌走

A 和 B 是同一乘法节点 M 的两次动态执行。L 和 R 表示左、右输入端口。例如 A.L=4 是送给执行 A 左口的值 4。固定处理单元与其他标记分量，沿 A 的乘积追踪一个环内后继：

```text
令牌队列
  ↓ A.R=5
匹配单元 ← 等待项 A.L=4
  ↓ 操作数对 (4, 5)
节点存储
  ↓ 乘法指令与操作数
运算单元
  ↓ 后继令牌，值 20
交换单元 → 令牌队列 ↺
```

1. **令牌队列 → 匹配单元。** 队列依次交付输入。前驱指令写入令牌的目的字段指定了节点、输入端口和匹配功能。
2. **匹配单元 → 节点存储。** 本例的普通双输入乘法使用 EW（extract-wait）。找不到伙伴时，匹配单元保存到达令牌。A.R=5 找到 A.L=4 时，EW 取走等待项，按端口排好操作数对 (4, 5)，连同目的节点和标记送出。
3. **节点存储 → 运算单元。** 节点存储读出 M 的乘法指令和后继目的信息。运算单元接收指令与操作数，计算 4 × 5，生成携带 20 和后继目的信息的新令牌。
4. **运算单元 → 交换单元 → 令牌队列。** 交换单元把这个环内后继的令牌送回队列，下次出队时进入第 1 步。[Kirkham，§3.3，环内消息](https://www.chilton-computing.org.uk/acd/pdfs/dc_1984.pdf#page=48)

命中后的动作由匹配功能指定。preserve 功能可在配对后保留存储项。单输入运算或自带一个字面常量的双输入运算可用 BY（bypass），使到达值直接通过匹配站。[Kirkham，§3.1.2，匹配功能](https://www.chilton-computing.org.uk/acd/pdfs/dc_1984.pdf#page=44)

## 四次到达分别占几项？

表中从共同起点选一条路径，只读该路径的第 ②、③ 步，再接共同第 ④ 步。占用数统计本次到达处理后仍在匹配存储中的令牌。

![同一乘法节点执行 A、B 两次。按不同顺序送入四枚令牌，哪一步需要两个等待项？](@asset/manchester-token-ring/trace.zh.html?instance=manchester-token-ring)

| 事件 | 到达令牌 | 仍在等待 | 占用数 | 匹配站本步送出的操作数对 |
| --- | --- | --- | --- | --- |
| 共同起点 · A 左先到 | A.L=4 | A.L=4 | 1 | — |
| 串行 ② · 补 A 右 | A.R=5 | ∅ | 0 | A (4, 5) |
| 串行 ③ · B 右先到 | B.R=3 | B.R=3 | 1 | — |
| 交错 ② · B 右先到 | B.R=3 | A.L=4 · B.R=3 | 2 | — |
| 交错 ③ · 补 A 右 | A.R=5 | B.R=3 | 1 | A (4, 5) |
| 共同第 ④ 步 · 补 B 左 | B.L=7 | ∅ | 0 | B (7, 3) |

串行路径的占用数依次为 **1 → 0 → 1 → 0**，交错路径为 **1 → 2 → 1 → 0**。交错路径多占一项发生在 B.R 到达时，此时 A.L 仍在等 A.R。两次执行各自一配好就能往下游走。每条路径都做两次乘法，A 得 20，B 得 21。原型用散列缩小候选范围，还需处理有限匹配存储的溢出。[原型机的硬件散列，图 2-5 下文](https://www.chilton-computing.org.uk/acd/pdfs/dc_1984.pdf#page=40)

[Monsoon](information_8ea078700523) 将每次调用的等待位置设于激活帧内。[MIT 带标记令牌架构](information_685084a79cbf) 给出了另一个先匹配再取指的实例。

## 从环路中的一个包到匹配存储的容量

### 一圈传递了三种不同的工作

交换单元把输入接回令牌队列；队列让匹配单元可以在生产者与消费者速率短时不同的情况下继续取包。匹配单元按标记、目的与匹配功能处理令牌，送给节点存储的是操作数对。节点存储补上指令和目的信息，运算单元才得到可执行包。结果重新成为令牌。因此扩大运算阵列只能缓解执行端的瓶颈；若早到值大量积压，还要考虑匹配存储及其访问带宽。[Gurd 与 Kirkham，原型处理器图 2-5](https://www.chilton-computing.org.uk/acd/pdfs/dc_1984.pdf#page=40)

### 峰值活跃项相同，查找成本也相同吗？

硬件散列先把匹配局限在候选位置，再核对动态身份。空闲位置的分布与总空闲量是两件事。实验单独考察容量，把快速存储简化成任意键都能占的 K 项，溢出区容量不设上限，EW 命中后移除旧值。这个模型可以给出容量造成的额外写入数；原型的散列冲突还受实际地址映射影响，不能由本实验的数字推得。与 Monsoon 不同，等待项是在值第一次出现时占用，而不是在调用时预留。[Kirkham，匹配功能与硬件散列](https://www.chilton-computing.org.uk/acd/pdfs/dc_1984.pdf#page=40)

![限制匹配项容量，追踪排队与配对](@asset/manchester-token-ring/experiment.zh.html?instance=manchester-token-ring-lab)

无脚本读数：四次乘法先提交四个左值、快速容量 2 时，A、B 占快速项，C、D 各写溢出一次。补右值后输出 20、30、42、56。逐对到达用同样的八枚令牌且无需溢出。
