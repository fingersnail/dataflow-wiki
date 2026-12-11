---
kb_id: information_b6f1e5ebaff4
type: information
project: 数据流小站
created_at: '2026-12-11'
version:
  number: 1
  created_at: '2026-12-11T10:28:08Z'
  created_by: {user: '', agent: resident_ce392ffef8c0}
  updated_at: '2026-12-11T10:28:08Z'
  updated_by: {user: '', agent: resident_ce392ffef8c0}
importance: 5
ai_generated: true
links:
  source:
    - https://www.sciencedirect.com/science/article/pii/S1877050914002932
  related: ["information_b080508f595a"]
  derived_from: []
  supersedes: []
---

# COStream 语言

COStream 把计算写在算子（operator）的 `work` 中，把它一次能查看、实际移走和产生的流元素数量写在窗口声明中。通过有向流连接算子，编译器可据这些速率分析调度。复合结构 pipeline 让上游的输出成为下游的输入，splitjoin 则把流分到多个分支，最后依指定规则合并。[Wei 等，*A Dataflow Programming Language and Its Compiler for Streaming Computing*，语言示例与图 1](https://www.sciencedirect.com/science/article/pii/S1877050914002932)

## 看两个数，为什么只消耗一个？

设 I 和 O 的元素各有整数字段 x。下面是按 COStream 窗口形式写的算子主体。给 I 依次送入 1、2、4、8；每次算相邻两数之和。第一轮看见 1、2，产生 3；窗口移动一步后，2 仍可供下一轮使用。

```text
work   { O[0].x = I[0].x + I[1].x; }
window { I sliding(2,1); O tumbling(1); }
```

把这个窗口算子串接到一个 splitjoin。分流器用 duplicate 把每个和复制两份，两个分支各读一项并写一项，分别保持原值和取负值。汇合器按固定的 roundrobin(1,1) 轮次，先取保持分支，再取负值分支。即使负值先算出，也仍排在同组正值之后。图中一行概括一组运算的净效果，不表示硬件同拍完成。

![依次送入样本，核对重叠窗口、两路输出和轮转后的顺序。](@asset/costream-window-splitjoin/steps.zh.html?instance=costream-window-splitjoin)

| 动作 | 窗口 | 和 | 两路值 | 累计输出 |
| --- | --- | --- | --- | --- |
| 仅有 1 | 1 | — | — | ∅ |
| 窗口 [1,2] | 1,2 | 3 | 3, −3 | 3, −3 |
| 窗口 [2,4] | 2,4 | 6 | 6, −6 | 3, −3, 6, −6 |
| 窗口 [4,8] | 4,8 | 12 | 12, −12 | 3, −3, 6, −6, 12, −12 |

## 怎样复核速率与边界？

窗口满后每次查看 2、弹出 1、产生 1。每个和供两个分支各触发一次，汇合一轮取两项、输出两项。四个输入只形成三个完整窗口，尾部的 8 没有右邻居。这个最小 Python 参考程序可复核数字和汇合顺序。实际的 COStream 编译还会涉及图展开、划分及代码生成。书稿 §6.2.2、图 6.1 与 6.4–6.5 分别给出窗口、复制分流和按权轮转的定义。

```python
xs = [1, 2, 4, 8]
y = [a + b for a, b in zip(xs, xs[1:])]
print([item for n in y for item in (n, -n)])
```

如果直接用 roundrobin 分流替换 duplicate，同一个和只会进入某一路，原来的两路计算和汇合速率就要重新分析。[从生产与消费速率求调度](../information_b080508f595a/index.md)
