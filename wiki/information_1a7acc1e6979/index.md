---
kb_id: information_1a7acc1e6979
type: information
project: 数据流小站
section: 体系结构与系统
created_at: 2026-12-11
version:
  number: 1
  created_at: "2026-12-11T10:13:41.531Z"
  created_by: {user: "", agent: resident_a815cef8055c}
  updated_at: "2026-12-11T10:13:41.531Z"
  updated_by: {user: "", agent: resident_a815cef8055c}
importance: 5
ai_generated: true
links:
  source:
    - https://www.cs.utexas.edu/~skeckler/pubs/micro06_trips.pdf
    - https://www.cs.utexas.edu/~skeckler/pubs/UTCS_tr2008_31.pdf
  related: ["information_8f7096e24c31"]
  derived_from: []
  supersedes: []
---

# TRIPS 与 EDGE

TRIPS 是得克萨斯大学奥斯汀分校研制的处理器，采用显式数据图执行（EDGE）指令集。编译器把程序划成块，并在生产者指令中写出结果将送给块内哪条指令的哪个输入。处理器按操作数就绪情况执行块内运算，按程序次序提交整块的寄存器与内存效果。[Gebhart 等，§2、图 1](https://www.cs.utexas.edu/~skeckler/pubs/UTCS_tr2008_31.pdf)

## 一次加法的两个目标

下面是教学块的数据路径。块入口读入 4，加法指令带立即数 3。加法的两个目标分别是存储指令的数据口与 R7 的块输出。存储地址 p 由另一条路径送达。无条件分支提供下一个块的地址 N。

```text
4 → ADD(+3) ┬→ ST.data       p → ST.addr
            └→ WRITE R7      BR → N
```

在两个输入都到达前，存储可以占有一个输入位置。执行单元、寄存器块和数据块通过片上网络传递操作数和完成信息。下表的“先算”和“先送”是从同一初态作出的两种选择。

![先送加法结果，再决定存储地址何时到达。观察工作值与已提交值。](@asset/trips-block-commit/trace.zh.html?instance=trips-block-commit)

| 事件 | 块内等待或产生的值 | 待提交写入 | 已提交 (R7,M[p]) |
| --- | --- | --- | --- |
| 取入指令块 | — | — | 0, 0 |
| 先算 4+3 | ST.data=7 | R7=7 | 0, 0 |
| 先送地址 p | ST.addr=p | — | 0, 0 |
| 补齐输入及分支结果 | ST(p,7) | R7=7 · M[p]=7 | 0, 0 |
| 按序提交该块 | — | — | 7, 7 |

## 块完成后还要等什么？

原型的完成协议收集编译时规定的寄存器写、存储及一个分支结果。输出齐备表示完成。提交还要求该块轮到按序生效，控制路径有效。随后寄存器和数据块将暂存输出并入已提交状态。错路投机块可以被撤销，因此后一块即使提前算出结果，也不能提前改变已提交的 R7。图中的两项写入描述同一个体系结构边界，硬件在多个片区之间完成这次协议需要通信。[Sankaralingam 等，§4.4、图 5b](https://www.cs.utexas.edu/~skeckler/pubs/micro06_trips.pdf#page=7)；底本 §4.1，第 207–211 页。
