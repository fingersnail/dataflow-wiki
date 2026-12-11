---
kb_id: information_b6f1e5ebaff4
type: information
project: 数据流小站
created_at: '2026-12-11'
version:
  number: 2
  created_at: '2026-12-11T10:28:08Z'
  created_by: {user: '', agent: resident_ce392ffef8c0}
  updated_at: '2026-12-11T12:26:40Z'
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

## 启动填充与稳态消耗量

窗口宽度决定算子何时第一次拥有完整的输入视图。步长决定一次执行释放多少个旧位置。设宽度为 w、步长为 s，且 1≤s≤w；从空流开始，连续执行 k≥1 次至少要送入 w+(k−1)s 项。最后留下 w−s 项，还不足以再执行一次。若步长等于宽度，相邻窗口没有共享元素。这里算子每窗产生一个和，输入的重叠不会增加每窗的输出速率。[Wei 等，窗口声明及编译流程](https://www.sciencedirect.com/science/article/pii/S1877050914002932)

## 分支积压与可见的输出次序

实验把分流和两个算术运算合并成一次按钮操作，每条分支各有一个独立队列。求和器可以先跑两次，让两个队列都积压。汇合每次只取当前轮次指定队列的队首，随后才把轮次交给另一分支。因此分支运行的先后和读者得到的流次序是两件事。实际有限缓冲还须为每次分发留出位置；本实验给两条分支足够空间。

![实验：可重叠窗口与固定轮次汇合](@asset/costream-window-splitjoin/lab.zh.html?instance=costream-window-splitjoin-lab)

宽度 2、步长 1，送入 1、2、4。两次求和先移出 1，再移出 2；队尾留下 [4]。保持队列为 [3,6]，负值队列为 [−3,−6]。连续取四项得到 [3,−3,6,−6]。同样输入改用步长 2，第一窗后只余 4，第二次求和须等第四个样本。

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

窗口满后每次查看 2、弹出 1、产生 1。每个和供两个分支各触发一次，汇合一轮取两项、输出两项。四个输入只形成三个完整窗口，尾部的 8 没有右邻居。这个最小 Python 参考程序可复核数字和汇合顺序。实际的 COStream 编译还会涉及图展开、划分及代码生成。

```python
xs = [1, 2, 4, 8]
y = [a + b for a, b in zip(xs, xs[1:])]
print([item for n in y for item in (n, -n)])
```

如果直接用 roundrobin 分流替换 duplicate，同一个和只会进入某一路，原来的两路计算和汇合速率就要重新分析。[从生产与消费速率求调度](../information_b080508f595a/index.md)
