---
kb_id: information_e0b6d771e85a
type: information
project: 数据流小站
created_at: '2026-12-11'
version:
  number: 2
  created_at: '2026-12-11T10:21:25Z'
  created_by: {user: '', agent: resident_ce392ffef8c0}
  updated_at: '2026-12-11T11:52:33Z'
  updated_by: {user: '', agent: resident_ce392ffef8c0}
importance: 5
ai_generated: true
links:
  source:
    - https://publications.csail.mit.edu/lcs/pubs/pdf/MIT-LCS-TR-218.pdf
    - https://link.springer.com/book/10.1007/978-1-4615-3988-9
  related: []
  derived_from: []
  supersedes: []
---

# VAL 与数组计算

VAL（Value-Oriented Algorithmic Language）用表达式定义值。一个 `forall` 表达式可以为每个下标求出一个元素，再把这些元素构成新数组。独立下标的计算因而可以重叠，数组中的位置仍由下标决定。[Ackerman 与 Dennis，*VAL — A Value-Oriented Algorithmic Language*，forall 块，印刷页 56–58](https://publications.csail.mit.edu/lcs/pubs/pdf/MIT-LCS-TR-218.pdf)

## 一个数组有几份独立工作？

下面是一个整数数组表达式。下标范围含两端，`construct` 对三个 J 分别建立结果，它们共同构成一个下标从 1 到 3 的数组。

```text
forall J in [1, 3]
    construct J*J
endall
```

从依赖关系看，有三条链：`J=1 → 1×1 → 位置1`、`J=2 → 2×2 → 位置2`、`J=3 → 3×3 → 位置3`。其中没有从一个乘法结果指向另一个乘法的边。图中空位只表示元素尚未算出。把第三条链放到第一条之前执行，观察 9 最后在哪个位置。

![选择先完成哪次乘法，同时观察按下标归位的构造器和按顺序取值的消费者。](@asset/val-array-indices/steps.zh.html?instance=val-array-indices)

| 完成的 (J, 值) | 数组 [1,2,3] 三格 | 重排暂存 | 顺序接口已收值 |
| --- | --- | --- | --- |
| 两条路径的起点 | [—,—,—] | ∅ | ∅ |
| 3→1→2：先到 (3,9) | [—,—,9] | (3,9) | ∅ |
| 再到 (1,1) | [1,—,9] | (3,9) | 1 |
| 最后到 (2,4) | [1,4,9] | ∅ | 1,4,9 |
| 1→2→3：先到 (1,1) | [1,—,—] | ∅ | 1 |
| 再到 (2,4) | [1,4,—] | ∅ | 1,4 |
| 最后到 (3,9) | [1,4,9] | ∅ | 1,4,9 |

## 编译器怎样实现这种构造？

这个教学例让乘法生产者在一条通道上逐次发送“下标、值”对。按下标归位的数组构造器先收到 (3,9)，就可以填写第 3 格，此时第 1、2 格仍可为空。另一种消费者约定把收到的第一个数放在位置 1；若直接把 9 交给它，9 就会落错位置。

图中的重排缓存记住下一个应交付的下标，起初为 1。它暂存 (3,9)，收到 (1,1) 时先送出 1；等 (2,4) 到达，再依次送出 4 和暂存的 9。顺序消费者实际收到的只有数值 1、4、9。若生产者本来就按下标次序发出结果，则可以直接接到同一个顺序消费者。这是两种实现所需接口的教学映射。[延伸阅读：数据流软件流水的代码映射](https://link.springer.com/book/10.1007/978-1-4615-3988-9)

VAL 要求同一个 `forall` 的各次求值彼此独立。下标合法时，各轮可以读取已有输入数组 A 的 `A[J−1]`，因为该元素并非由本次构造的另一轮产生。若结果数组 R 的 `R[J]` 依赖这次构造中的 `R[J−1]`，那就是递推，须另行表达，例如用迭代把上一轮结果传给下一轮。对于彼此独立的三个平方，一个乘法单元可以顺序计算；能否重叠执行还取决于可用单元。[VAL 手册，§7.5，印刷页 55–58](https://publications.csail.mit.edu/lcs/pubs/pdf/MIT-LCS-TR-218.pdf#page=58)
