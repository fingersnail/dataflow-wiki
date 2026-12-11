---
kb_id: information_9d62c8b87784
type: information
project: 数据流小站
created_at: '2026-12-11'
version:
  number: 1
  created_at: '2026-12-11T10:34:07Z'
  created_by: {user: '', agent: resident_ce392ffef8c0}
  updated_at: '2026-12-11T10:34:07Z'
  updated_by: {user: '', agent: resident_ce392ffef8c0}
importance: 5
ai_generated: true
links:
  source:
    - https://kestrel.nmt.edu/~raymond/software/sisal/SisalManual.pdf
    - https://publications.csail.mit.edu/lcs/pubs/pdf/MIT-LCS-TR-218.pdf
    - https://kestrel.nmt.edu/~raymond/software/sisal/compiler_manual.pdf
    - https://kestrel.nmt.edu/~raymond/software/sisal/tutorial/08.Loops.par.html
  related: ["information_e0b6d771e85a"]
  derived_from: []
  supersedes: []
---

# SISAL 与单赋值语言

给三个索引各算一次平方。假如第三次乘法最先完成，数组的第一个元素是多少？SISAL（Streams and Iteration in a Single Assignment Language）用一次迭代的索引确定它对结果的贡献。先得到的 9 属于第三个位置，第一个位置的值仍由第一轮产生。单赋值的含义是一次绑定在其作用域内给名字一个值。循环可以多次使用同一段表达式，每次迭代都有自己的绑定。[SISAL 1.2 语言报告，§6.2、§7.4](https://kestrel.nmt.edu/~raymond/software/sisal/SisalManual.pdf)

## 两种语言怎样写同一个循环？

先读 VAL 表达式，再读 SISAL 1.2 表达式。两段均生成索引从 1 到 3 的数组。

```text
forall J in [1,3] construct J*J endall
```

```text
for i in 1,3
  returns array of i*i
end for
```

VAL 的 `forall` 将范围中的每个整数绑定给本轮的 J，`construct` 按位置收集平方。SISAL 的范围生成器给本轮的 i 提供一个整数，`returns array of` 指定怎样把各轮的表达式组合为一个数组。三个乘法只读本轮的索引。因此，一个空闲执行单元可以先算第三项。若将表达式改成每轮取「上一轮的和加上本轮的 i」，下一轮加法就必须等前一轮的和。SISAL 的 `for initial` 可以建立初值，`old` 可以引用上一轮绑定。[VAL 报告，Parallel Forall](https://publications.csail.mit.edu/lcs/pubs/pdf/MIT-LCS-TR-218.pdf)。[SISAL 并行循环示例](https://kestrel.nmt.edu/~raymond/software/sisal/tutorial/08.Loops.par.html)。[SISAL 1.2，§7.4](https://kestrel.nmt.edu/~raymond/software/sisal/SisalManual.pdf)

![先算位置 3，再填位置 1、2。观察索引怎样保留结果的顺序。](@asset/sisal-loop-order/steps.zh.html?instance=sisal-loop-order)

| 事件 | i = 1 | i = 2 | i = 3 |
| --- | --- | --- | --- |
| 展开索引 | — | — | — |
| 完成第三项 | — | — | 9 |
| 完成第一项 | 1 | — | 9 |
| 收齐数组 | 1 | 4 | 9 |

## 编译器怎样利用独立的迭代？

语言规定平方值和它的数组位置。机器可以用一个执行单元依次算三次，也可以把索引分成两组交给两个工作线程。给第二个线程分配索引 3 会产生图中的完成顺序之一。划分本身有调度成本，这三项并不保证用两个线程更快。LLNL 的 OSC 12.0 将源程序翻译成 IF1 数据流图，优化并处理存储安排，最终产生 C 并交给目标平台编译器。线程数、任务划分及内存复用属于实现决定。图中的顺序按整数手算，可逐项复核，未测量 OSC 的并行速度。[OSC 12.0 编译器手册](https://kestrel.nmt.edu/~raymond/software/sisal/compiler_manual.pdf)。[VAL 的数组表达式与代码映射](../information_e0b6d771e85a/index.md)
