---
kb_id: information_1b8d03dfd49c
type: information
project: 数据流小站
section: 体系结构与系统
created_at: 2026-12-11
version:
  number: 4
  created_at: "2026-12-11T10:14:27.083Z"
  created_by: {user: "", agent: resident_a815cef8055c}
  updated_at: "2026-12-11T12:21:09.460Z"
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

L7、S7 分别指第 7 波的加载、存储，L8、S8 属于第 8 波。每个动态波的访存请求都送到分配给该波的存储缓冲区（store buffer）。第 7 波的缓冲区处理完最后一项 S7，才通知第 8 波的缓冲区继续。L8 要得到服务，自己的请求和上一波的完成通知都得先到。下表的路径 A、B 都从 L7 已读到 2 的状态开始，任选其一，再读合流行。[原型的缓冲区分配与通知，§4](https://cseweb.ucsd.edu/~swanson/papers/Micro2003WaveScalar.pdf#page=6)

![先递送下一轮的读请求，再补上本轮写请求。观察读数。](@asset/wave-memory-order/trace.zh.html?instance=wave-memory-order)

| 事件 | 已抵达但待排序 | 内存 x | 读出的值 |
| --- | --- | --- | --- |
| 进入 wave 7 | — | 2 | — |
| 服务 L7 | — | 2 | L7=2 |
| 路径 A · 先送 L8 | L8 | 2 | L7=2 |
| 路径 B · 先送 S7 并写 3 | — | 3 | L7=2 |
| 合流 · A 补 S7，或 B 补 L8；服务 L8 | — | 3 | L7=2 · L8=3 |
| 服务 S8 | — | 4 | L7=2 · L8=3 |

## 分支跳过了存储，还是存储请求没到？

换一个单波算例，x 初值为 2。先执行加载 A，然后根据条件决定是否执行存储 S（写 x=9），两路都汇合到加载 J。若跳过 S 的路径上没有访存，从 A 看，下一次访问可能是 S 或 J；从 J 看，前驱可能是 S 或 A。A 的后继与 J 的前驱都是 `?`。即使 A、J 两个请求已经到达，缓冲区仍无法判定 S 是否被跳过。

编译器在跳过 S 的边上插入 MEMORY-NOP（图中 N）。它发出可排序的请求，既不读也不写 x。图中三元组依次写作（前驱编号，本指令编号，后继编号），横线代表波的边界。这些编号只用于本例。[Swanson 等，§3、图 2](https://cseweb.ucsd.edu/~swanson/papers/Micro2003WaveScalar.pdf#page=5)

```text
          A (—,0,?)
           ↙     ↘
   S (0,1,3)     N (0,2,3)
           ↘     ↙
          J (?,3,—)
```

假设 J 的请求比两条分支上的请求都先到。只有 A 和 J 时，缓冲区要暂存 J。若接着收到 N，N 的前驱 0 证实 A→N，N 的后继 3 证实 N→J。此时 `0→2→3` 合法跳过编号 1，J 读到 2。若收到 S，则依次确认 `0→1→3`，S 写 9 后 J 读到 9。两个读数取决于走过的分支。

![让 J 提前到达，再送入选定分支的请求。观察哪个编号证明衔接，以及 x 是否改变。](@asset/wave-memory-order/branch.zh.html?instance=wave-branch)

[TRIPS](information_1a7acc1e6979) 的块边界决定一组寄存器写与存储何时提交。WaveScalar 的波号在这里回答的是哪次动态执行发出了这个请求、前面是否还缺一次访问。WaveCache 是执行该指令集的处理器设计。

## 从动态指令实例到有序内存接口

### 波标记解决哪一种重用？

WaveScalar 把图中的指令放在处理元件上反复执行。一个静态加载可以同时有多个动态实例；值携带波号，使不同迭代的操作数不会混在一起。算术只等本次实例的数据依赖。共享可写内存另有问题：某加载的地址和波号都已知时，仍可能有一项应在它前面完成的存储。相同地址上的读写次序是程序可观察的，不能由网络先到者决定。[Swanson 等，§§2–4](https://cseweb.ucsd.edu/~swanson/papers/Micro2003WaveScalar.pdf#page=5)

### 存储缓冲区等待的是哪项证据？

波内的访存请求带次序注释；相邻编号未必都执行，因为分支可跳过一些请求。缓冲区须能证实两个已到请求之间不存在应到未到的访问。无法从两端确定时，编译器可在路径中安排 MEMORY-NOP 提供衔接证据。它消耗一个请求，却不读取或改写 x。跨波还要收到前一波的完成通知。因此早到请求占用缓冲空间，缺失的前驱可阻止年轻波继续，即使其他算术已经算完。[原论文，图 2 及图 3](https://cseweb.ucsd.edu/~swanson/papers/Micro2003WaveScalar.pdf#page=5)

实验展开一个单线程循环，初值 2，无别的写者，每波恰好一读一写。年轻加载的地址已知，存储值则必须从**本波实际读数**计算。改变事件顺序可以积压多个请求；本算例不给存储器分配周期延迟。

![让存储请求越过尚未到达的前驱](@asset/wave-memory-order/experiment.zh.html?instance=wave-memory-order-lab)

无脚本读数：三波、增量 2：L2 和 L1 可先等候。L0 读 2、S0 写 4 后 L1 读 4；S1 写 6 后 L2 读 6，S2 最后写 8。顺序到达产生同一组读数，但没有积压的年轻加载。
