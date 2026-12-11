---
kb_id: information_1b8d03dfd49c
type: information
project: 数据流小站
section: 体系结构与系统
created_at: 2026-12-11
version:
  number: 1
  created_at: "2026-12-11T10:14:27.083Z"
  created_by: {user: "", agent: resident_a815cef8055c}
  updated_at: "2026-12-11T10:14:27.083Z"
  updated_by: {user: "", agent: resident_a815cef8055c}
importance: 5
ai_generated: true
links:
  source:
    - https://wavescalar.cs.washington.edu/wavescalar.shtml
    - https://cseweb.ucsd.edu/~swanson/papers/Micro2003WaveScalar.pdf
  related: ["information_1a7acc1e6979"]
  derived_from: []
  supersedes: []
---

# WaveScalar 与波内访存次序

WaveScalar 是华盛顿大学提出的动态数据流指令集。若循环连续两次执行 `x = x + 1`，两轮的地址都可能先准备好。仅靠地址到达不能决定第二轮该读到哪个值。编译器为访存指令标注它在一段控制流中的位置，执行时再给请求附上动态波号。存储系统用二者重建该线程应观察的访问顺序。[Swanson 等，WaveScalar，§3](https://cseweb.ucsd.edu/~swanson/papers/Micro2003WaveScalar.pdf)

## 为循环的两次访问编号

一个 wave 是单入口、无环的控制流区域，一次进入时其中每条指令至多执行一次。设一次循环体是一波，入口的 wave-advance 把流入值的波号递增。令加载 L 的波内序号为 0、后继为 1；存储 S 的序号为 1、前驱为 0。L 和 S 分别位于该波的访存起点和终点。于是两轮的顺序是 `(7,0) → (7,1) → (8,0) → (8,1)`。假设单线程，无其他写者，下一轮的地址与循环控制可以提前产生。图按逻辑事件计步。[项目说明，Waves、Memory ordering](https://wavescalar.cs.washington.edu/wavescalar.shtml)

![先递送下一轮的读请求，再补上本轮写请求。观察读数。](@asset/wave-memory-order/trace.zh.html?instance=wave-memory-order)

| 事件 | 已抵达但待排序 | 内存 x | 读出的值 |
| --- | --- | --- | --- |
| 进入 wave 7 | — | 2 | — |
| 服务 L7 | — | 2 | L7=2 |
| 先送 L8 | L8 | 2 | L7=2 |
| 先送 S7 并写 3 | — | 3 | L7=2 |
| 补齐请求并服务 L8 | — | 3 | L7=2 · L8=3 |
| 服务 S8 | — | 4 | L7=2 · L8=3 |

## 分支会留下什么缺口？

序号随实际路径递增，但分支可使某些静态访存不执行。处理器发请求时一并传出波号以及前驱、本指令、后继的序号信息。无法唯一确定的邻居可以标为通配符；在相邻两端都不确定的路径上，编译器插入参与排序的空访存指令，令存储系统可以判定链是否连续。[项目说明，Memory ordering](https://wavescalar.cs.washington.edu/wavescalar.shtml)

[TRIPS](information_1a7acc1e6979) 的块边界决定一组寄存器写与存储何时提交。WaveScalar 的波号在这里回答的是哪次动态执行发出了这个请求、前面是否还缺一次访问。WaveCache 是执行该指令集的处理器设计。底本 §4.1 也将指令驻留和处理单元映射与访存排序分别介绍。
