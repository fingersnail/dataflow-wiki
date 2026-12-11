---
kb_id: information_b6f1e5ebaff4
type: information
project: 数据流小站
created_at: '2026-12-11'
version:
  number: 3
  created_at: '2026-12-11T10:28:08Z'
  created_by: {user: '', agent: resident_ce392ffef8c0}
  updated_at: '2026-12-11T12:41:08Z'
  updated_by: {user: '', agent: resident_ce392ffef8c0}
importance: 5
ai_generated: true
links:
  source:
    - https://doi.org/10.1016/j.procs.2014.05.116
    - https://github.com/DML308/COStream/blob/4f7cd2d3c00e504fbee12d03204fb1121f844674/src/ANSI-C.y#L591-L650
  related: ["information_b080508f595a"]
  derived_from: []
  supersedes: []
---

# COStream 语言

COStream 用有向数据流连接算子。算子实例在初始化时执行一次 `init` 块。`work` 块定义可重复触发的一步计算。`window` 声明规定每次触发可以查看多少项、移走多少项、产生多少项。论文图 1 的移动平均算子让相邻两次计算共用部分输入样本。[Wei 等，*A Dataflow Programming Language and Its Compiler for Streaming Systems*，§3.2、图 1](https://doi.org/10.1016/j.procs.2014.05.116)

## 启动填充与稳态消耗量

窗口宽度决定算子何时第一次拥有完整的输入视图。步长决定一次执行释放多少个旧位置。设宽度为 w、步长为 s，且 1≤s≤w；从空流开始，连续执行 k≥1 次至少要送入 w+(k−1)s 项。最后留下 w−s 项，还不足以再执行一次。若步长等于宽度，相邻窗口没有共享元素。这里算子每窗产生一个和，输入的重叠不会增加每窗的输出速率。[Wei 等，窗口声明及编译流程](https://www.sciencedirect.com/science/article/pii/S1877050914002932)

## 分支积压与可见的输出次序

窗口求和时，分流器把和复制到两个分支各自的输入队列。分别完成恒等或取负运算，才会把结果放入该分支的输出队列。汇合器只读轮到的分支队首；若该队列为空，尝试读取后，另一路的值和当前轮次都保持原样。本实验为各队列提供足够空间。

![实验：可重叠窗口与固定轮次汇合](@asset/costream-window-splitjoin/lab.zh.html?instance=costream-window-splitjoin-lab)

宽度 2、步长 1，送入 1、2，执行窗口求和，两路各收到 3。先完成取负分支并尝试汇合：恒等队列空，−3 留在取负队列，累计输出为空。再完成恒等分支，取两次依次得到 3、−3。继续送入 4、8，各形成一窗，最终得到 [3,−3,6,−6,12,−12]；每窗改让恒等先完成，交付次序相同。

## 看两个数，为什么只消耗一个？

设 I 和 O 的元素各有整数字段 x。下面是按 COStream 窗口形式写的算子主体。给 I 依次送入 1、2、4、8；每次算相邻两数之和。第一轮看见 1、2，产生 3；窗口移动一步后，2 仍可供下一轮使用。

```text
work   { O[0].x = I[0].x + I[1].x; }
window { I sliding(2,1); O tumbling(1); }
```

输入 I 的 `sliding(2,1)` 将第二项保留给下一次触发。输出 O 的 `tumbling(1)` 每窗恰有一个输出位置，相邻输出窗口没有重叠。[Wei 等，§3.2、图 1](https://doi.org/10.1016/j.procs.2014.05.116)

在教学例中，流水线把窗口产生的和送给一个 splitjoin。`split duplicate();` 将每个和复制两份，恒等与取负分支各得一份。按此顺序声明两个分支时，`join roundrobin(1,1);` 先从恒等分支取一项，再从取负分支取一项。第一窗的 −3 即使先算完，也要留在自己的队列里，等汇合器从恒等分支取走 3。[COStream 编译器的分流与汇合语法，第 591–650 行](https://github.com/DML308/COStream/blob/4f7cd2d3c00e504fbee12d03204fb1121f844674/src/ANSI-C.y#L591-L650)

![依次送入样本，核对重叠窗口、两路输出和轮转后的顺序。](@asset/costream-window-splitjoin/steps.zh.html?instance=costream-window-splitjoin)

“仅有 1”后的两行是可选的先后次序。两条路径都接到“两路均已完成”。

| 动作 | 窗口 | 和 | 待取：恒等／取负 | 下次读取 | 累计输出 |
| --- | --- | --- | --- | --- | --- |
| 仅有 1 | 1 | — | — / — | 恒等 | ∅ |
| 取负先完成 | 1, 2 | 3 | — / −3 | 恒等 | ∅ |
| 恒等先完成 | 1, 2 | 3 | 3 / — | 恒等 | ∅ |
| 两路均已完成 | 1, 2 | 3 | 3 / −3 | 恒等 | ∅ |
| 已取恒等分支 | 1, 2 | 3 | — / −3 | 取负 | 3 |
| 第一窗已合并 | 1, 2 | 3 | — / — | 恒等 | 3, −3 |
| 窗口 [2,4] | 2, 4 | 6 | — / — | 恒等 | 3, −3, 6, −6 |
| 窗口 [4,8] | 4, 8 | 12 | — / — | 恒等 | 3, −3, 6, −6, 12, −12 |

## 怎样复核速率与边界？

窗口满后每次查看 2、弹出 1、产生 1。每个和供两个分支各触发一次，汇合一轮取两项、输出两项。四个输入只形成三个完整窗口，尾部的 8 没有右邻居。这个最小 Python 参考程序可复核数字和汇合顺序。实际的 COStream 编译还会涉及图展开、划分及代码生成。

```python
from collections import deque

def simulate(order):
    samples = [1, 2, 4, 8]
    queues = [deque(), deque()]
    turn = 0
    output = []
    for left, right in zip(samples, samples[1:]):
        total = left + right
        for branch in order:
            queues[branch].append(total if branch == 0 else -total)
            while queues[turn]:
                output.append(queues[turn].popleft())
                turn = 1 - turn
    return output

assert simulate((0, 1)) == simulate((1, 0))
print(simulate((1, 0)))
```

如果直接用 roundrobin 分流替换 duplicate，同一个和只会进入某一路，原来的两路计算和汇合速率就要重新分析。[从生产与消费速率求调度](../information_b080508f595a/index.md)
