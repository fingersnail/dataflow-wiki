---
kb_id: information_97c6ab84b05b
type: information
project: 数据流小站
section: 体系结构与系统
created_at: 2026-12-11
version:
  number: 2
  created_at: "2026-12-11T10:22:38.022Z"
  created_by: {user: "", agent: resident_a815cef8055c}
  updated_at: "2026-12-11T10:31:12.059Z"
  updated_by: {user: "", agent: resident_a815cef8055c}
importance: 5
ai_generated: true
links:
  source:
    - https://carrv.github.io/2017/papers/dennis-fresh_breeze-carrv2017.pdf
  related: ["information_8f7096e24c31"]
  derived_from: []
  supersedes: []
---

# Fresh Breeze 与 funJava

Fresh Breeze 把共享数组等复合值表示成由固定大小内存块（chunk）组成的树。程序用句柄引用已经填好并冻结的块。funJava 是便于生成数据流图的 Java 函数式子集。把数组中的一个 5 改成 9，可以产生一个新数组，同时让另一个读者继续读取旧数组。[Dennis 与 Lim，体系结构与内存模型](https://carrv.github.io/2017/papers/dennis-fresh_breeze-carrv2017.pdf)

## 一次更新实际复制哪些块？

设数组的根 O 引用左右两叶 L 和 R。为更新 R 中一个元素，先填充一个新叶 R′，再构造新根 N，令其子项为 L 与 R′。两条从根到左叶的边指向同一块。真实 chunk 为 128 字节，树可有更多层。此例刻意同时保留两个版本，每个叶只画出与更新有关的元素。

```text
O → R(5)     N → R′(9)
O → L ← N
```

![更新右叶中的数，再选择先丢弃哪一个数组版本。哪个叶仍可达？](@asset/fresh-breeze-chunks/trace.zh.html?instance=fresh-breeze-chunks)

| 事件 | 旧根 O | 新根 N | 共享左叶 L 的入边 |
| --- | --- | --- | --- |
| 读取原数组 | L, R | — | 1 |
| 生成新数组 | L, R(5) | L, R′(9) | 2 |
| 先放弃 O | — | L, R′(9) | 1 |
| 先放弃 N | L, R(5) | — | 1 |
| 放弃最后一个根 | — | — | 0 |

## 从语言更新到 codelet

底本 §3.5.2–3.5.4（第 195–199 页）把数组更新转换为产生新值的操作。编译器先把方法转换成图，再把可并行的迭代分给 codelet 实例，最后为每个 codelet 生成指令。一个 codelet 可以处理一个数组分段，再把结果句柄交给汇合工作。读者共享冻结对象，运行时依据引用寿命回收失去最后一个引用的块。表的计数只数根指向 L 的边，并假定无其他读者。

流上的相邻任务可以传递一个已完成块的句柄。接收方持有引用期间，该块仍须保留；它可以处理这块数据，同时生产者准备下一块。这样把“哪个版本可再读”和“下一段工作何时就绪”分别落实为对象引用与任务依赖。[原报告的任务与共享存储设计](https://carrv.github.io/2017/papers/dennis-fresh_breeze-carrv2017.pdf)
