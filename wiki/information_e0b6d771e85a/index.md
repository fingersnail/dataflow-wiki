---
kb_id: information_e0b6d771e85a
type: information
project: 数据流小站
created_at: '2026-12-11'
version:
  number: 1
  created_at: '2026-12-11T10:21:25Z'
  created_by: {user: '', agent: resident_ce392ffef8c0}
  updated_at: '2026-12-11T10:21:25Z'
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

![改变前三个平方的计算次序，检查下标 3 是否始终接到 9。](@asset/val-array-indices/steps.zh.html?instance=val-array-indices)

| 动作 | [1] | [2] | [3] |
| --- | --- | --- | --- |
| 定义域 1…3 | — | — | — |
| 先算 J=3 | — | — | 9 |
| 再算 J=1 | 1 | — | 9 |
| 构造完成 | 1 | 4 | 9 |
| 先算 J=1 | 1 | — | — |
| 再算 J=2 | 1 | 4 | — |

## 编译器怎样实现这种构造？

一种直接映射让下标生成器送出 J，乘法节点产生与这个下标对应的平方，数组构造节点按下标收集结果。若下游只按相同次序逐元素消费，编译器还可以安排生产者有序发出 1、4、9，让一条弧分时传递元素；若允许乱序完成，就必须保留下标或先恢复次序，才能交给假定有序的消费者。Gao 与 Dennis 的书稿 §1.2.4.3、图 1.16 区分了数组值、按元素分配弧以及沿一条弧分时传递的表示。[Gao，数据流软件流水的代码映射](https://link.springer.com/book/10.1007/978-1-4615-3988-9)

本例的独立性细到元素。只有一个乘法单元时可以依次执行三次，有足够单元才可能同时求三个平方。如果某个表达式使用前一元素的结果，则会新增跨下标依赖，必须先取得所依赖的值。语言定义了数组的值，实际重叠程度还取决于这张图怎样映射到机器。
