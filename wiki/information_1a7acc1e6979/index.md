---
kb_id: information_1a7acc1e6979
type: information
project: 数据流小站
section: 体系结构与系统
created_at: 2026-12-11
version:
  number: 4
  created_at: "2026-12-11T10:13:41.531Z"
  created_by: {user: "", agent: resident_a815cef8055c}
  updated_at: "2026-12-11T12:20:25.446Z"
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

设寄存器 R1、R2 分别保存 4 和 3，另一路提供地址 p。普通双输入 ADD 把和送到两个目标。ST 是存储指令，需要地址和数据两个输入。WRITE R7 表示块的寄存器写输出，M[p] 表示地址 p 处的内存字。块末分支 BR 把下一块地址 N 送给全局控制片区。初始 R7 和 M[p] 都是 0。

```text
读 R1 (4) → ADD 左输入
读 R2 (3) → ADD 右输入
ADD.T0 → ST.data      p → ST.addr
ADD.T1 → WRITE R7
BR → N
```

这里的 T0、T1 是同一条普通 ADD 指令的两个显式目标字段，各指定消费位置。原型的带立即数格式只保留 T0。本例将 3 从 R2 送进右输入，因此两条结果边都能直接编码。ST 的地址和数据可按任一次序到达。[指令格式，图 1](https://www.cs.utexas.edu/~skeckler/pubs/micro06_trips.pdf#page=2)

![先送加法结果，再决定存储地址何时到达。观察工作值与已提交值。](@asset/trips-block-commit/trace.zh.html?instance=trips-block-commit)

| 事件 | 块内等待或产生的值 | 待提交写入 | 已提交 (R7,M[p]) |
| --- | --- | --- | --- |
| 取入指令块 | — | — | 0, 0 |
| 先算 4+3 | ADD.T0 → ST.data=7 | ADD.T1 → WRITE R7=7 | 0, 0 |
| 先送地址 p | ST.addr=p | — | 0, 0 |
| 补齐输入及分支结果 | RT + DT + BR(N) → GT | R7=7 · M[p]=7 | 0, 0 |
| GT 按序发出提交命令 | GT → RT, DT | R7=7 · M[p]=7 | 0, 0 |
| RT、DT 执行提交 | — | — | 7, 7 |
| GT 收齐确认，释放块资源 | RT, DT → GT | — | 7, 7 |

## 收到结果后，谁让写入生效？

1. **完成。** 寄存器片区（RT）报告本块预期的寄存器写已到，数据片区（DT）报告预期的存储已到。全局控制片区（GT）还要从操作数网络收到 BR 给出的 N。三项到齐，GT 才判定块完成。此时读已提交状态仍得 (0,0)。
2. **提交命令。** 有效块轮到按序提交时，GT 向各片区广播命令。在原型中，较老块的命令均已发出即可保持顺序，各片区按序处理。
3. **更新与确认。** RT 将 7 写入体系结构寄存器 R7，DT 将 7 写入 M[p]。两类片区各自汇总并回传提交确认。GT 收齐两路确认，才知道这块占用的资源可以释放。图中的 (7,7) 是两处写入都已生效后的读数。

[提交消息时序，图 5(b)](https://www.cs.utexas.edu/~skeckler/pubs/micro06_trips.pdf#page=6) · [完成、提交与确认协议，§4.4](https://www.cs.utexas.edu/~skeckler/pubs/micro06_trips.pdf#page=7)。

## EDGE 的寻址单位与块的生存期

### 哪些边需要经过体系结构寄存器？

EDGE 程序把控制流划成指令块。块内生产者在静态编码中指定消费者及输入端，用操作数网络把值发给目标指令槽。接收端保存先到的输入，满足该指令的数据及谓词条件才发射。块间需要保留的标量通过显式读写寄存器操作传递；内存依赖还有单独的排序约束。因此块边界也是编译决策：把一条高频边留在块内可省去跨块传值，但编码可容纳的目标数、块容量和分支路径都限制可合并的范围。[Sankaralingam 等，§§2、4.2](https://www.cs.utexas.edu/~skeckler/pubs/micro06_trips.pdf#page=7)

### 完成、推测与按序提交

处理器可同时容纳多个块。寄存器片区和数据片区收到本块预期的输出后报告完成，全局控制片区还要知道分支目的。即使年轻块已算出所有输出，也不能越过老块提交。否则错误分支上的写寄存器或写内存会成为外部可见状态。全局提交命令与片区确认构成另一段通信；持有推测结果占用缓冲及块位置，缩短块内最长依赖链不能消除这种等待。[原论文，图 5(b) 与 §4.4](https://www.cs.utexas.edu/~skeckler/pubs/micro06_trips.pdf#page=7)

实验把寄存器片区简化为一个 R7，把各片区的完成消息合为一次完成事件；A、B 各写一次 R7。错误预测只撤销 B，本例截至 A 提交为止，不模拟正确路径的重新取指。

![让两个块以不同顺序完成，观察提交前沿](@asset/trips-block-commit/experiment.zh.html?instance=trips-block-commit-lab)

无脚本读数：若 B 先算出 9，R7 仍为 0。A 算出 4 后先提交，R7 变为 4；预测命中才允许 B 提交为 9。若预测失误，B 被撤销，R7 最终为 4。
