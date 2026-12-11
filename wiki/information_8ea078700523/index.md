---
kb_id: information_8ea078700523
type: information
project: 数据流小站
section: 体系结构与系统
created_at: 2026-12-11
version:
  number: 1
  created_at: "2026-12-11T10:11:00.504Z"
  created_by: {user: "", agent: resident_a815cef8055c}
  updated_at: "2026-12-11T10:11:00.504Z"
  updated_by: {user: "", agent: resident_a815cef8055c}
importance: 5
ai_generated: true
links:
  source:
    - https://people.eecs.berkeley.edu/~kubitron/cs252/handouts/papers/p398-papadopoulos.pdf
    - https://www.sciencedirect.com/science/article/pii/074373159090031J
  related: ["information_8f7096e24c31"]
  derived_from: []
  supersedes: []
---

# Monsoon 与显式令牌存储

Monsoon 是 MIT 与 Motorola 研制的数据流多处理机。假设两次调用都在算 `左值 − 右值`，第一次调用的右值 3 提早到达。机器怎样在另一次调用也开始后找回这个 3？**显式令牌存储**（Explicit Token Store，ETS）给每次调用分配一块工作存储，称为激活帧。编译器为这条减法指定帧内偏移，处理器凭令牌里的帧指针找到这一次减法等待的位置。[Papadopoulos 与 Culler，§2、图 1](https://people.eecs.berkeley.edu/~kubitron/cs252/handouts/papers/p398-papadopoulos.pdf#page=2)

## 同一条指令怎样找到两个槽？

设处理单元上的两次调用 A、B 执行同一条减法指令。每枚输入令牌给出值、指令指针 IP、帧指针 FP 和目的输入端口。IP 让处理器取出指令，从中读到偏移 3。A 的 FP 是 100，B 的 FP 是 200，因此本地帧存储的两个有效地址分别为 103 和 203。端口决定这个值是被减数还是减数，即使右端口先收到令牌，运算次序仍然确定。[原论文，§§2、3.1](https://people.eecs.berkeley.edu/~kubitron/cs252/handouts/papers/p398-papadopoulos.pdf#page=2)

## 两个槽都满时可以计算哪一次减法？

下图是手算例子。A 算 `8 − 3`，B 算 `20 − 7`，各端口恰好收到一枚令牌。P 用 0 和 1 表示本例普通二元匹配规则中的空和满；Monsoon 实机每字配有三位状态信息，可支持其他操作。横线表示槽内没有有效操作数，清除存在状态即可让旧数据失效。每行记录一次事件处理后的状态，行距没有时钟含义。[原论文，§3.2](https://people.eecs.berkeley.edu/~kubitron/cs252/handouts/papers/p398-papadopoulos.pdf#page=5)

![让右输入先到，再选择哪次调用先完成。哪一个槽会清空？](@asset/monsoon-frames/trace.zh.html?instance=monsoon-frames)

| 事件 | 帧 A · 槽 103 (P, 值) | 帧 B · 槽 203 (P, 值) | 已发出的结果 |
| --- | --- | --- | --- |
| 分配两帧 | 0, — | 0, — | — |
| 送 A 的右输入 3 | 1, 3 | 0, — | — |
| 送 B 的左输入 20 | 1, 3 | 1, 20 | — |
| 送 A 的左输入 8 | 0, — | 1, 20 | A → 5 |
| 送 B 的右输入 7 | 1, 3 | 0, — | B → 13 |
| 送剩余输入 | 0, — | 0, — | A → 5 · B → 13 |
| 调用完成，释放帧 | 已归还 | 已归还 | A → 5 · B → 13 |

读到“送 B 的左输入 20”时，两槽都有数据，但 20 和 3 属于不同调用，各自还缺一个输入。接下来有两条可选路径。若 A 的 8 先到，处理器访问满槽 103，取出 3、将槽标空，把两个值交给算术单元，随后把结果 5 和后继目的地址组成新令牌。若 B 的 7 先到，计算的就是 20 − 7。表中这两行是从同一状态分出的两种选择。

## 谁回收槽，谁回收帧？

槽在匹配时就恢复为空，调用的其他指令仍可使用同一帧。编译器生成的图在这次调用的所有帧用途结束后显式释放整帧。若旧令牌还会访问 103 就把基址 100 交给新调用，旧令牌可能读到新调用的值。这就是帧复用必须等待完成的原因。[原论文，§2](https://people.eecs.berkeley.edu/~kubitron/cs252/handouts/papers/p398-papadopoulos.pdf#page=2)

在整机中，包交换网络连接处理单元及保存共享数据结构的 I-structure 存储单元。上述 103、203 均在目标处理单元的本地帧存储。处理路径依次经过取指、地址计算、存在状态检查、帧存取、算术和结果令牌形成，目标在别处的令牌经网络发出。[原论文，§3、图 2](https://people.eecs.berkeley.edu/~kubitron/cs252/handouts/papers/p398-papadopoulos.pdf#page=4)；另见 Gao 等《Dataflow Model of Computation》§1.3.3，第 39–43 页。

关联查找回答相邻的问题：MIT 带标记令牌机器如何用目标与调用上下文搜索仍在等待的伙伴？在 ETS 中，调用开始时分配的帧已经给出了等待位置。代价是每个活跃调用都要预留帧空间，即使某些槽在大部分时间里为空。
