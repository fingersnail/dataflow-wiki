---
kb_id: information_7b767a831781
type: information
project: 数据流小站
section: 体系结构与系统
created_at: 2026-12-11
version:
  number: 3
  created_at: "2026-12-11T10:17:29.774Z"
  created_by: {user: "", agent: resident_a815cef8055c}
  updated_at: "2026-12-11T11:07:26.005Z"
  updated_by: {user: "", agent: resident_a815cef8055c}
importance: 5
ai_generated: true
links:
  source:
    - https://www.collectionscanada.ca/obj/thesescanada/vol1/QMM/TC-QMM-60009.pdf
  related: ["information_8f7096e24c31"]
  derived_from: []
  supersedes: []
---

# 递归程序图与 McGill 混合数据流机

递归调用可以共用一张程序图。在 McGill 混合数据流机（MDFA）上，一次调用内部遵循静态数据流规则，输入就绪的节点可以执行。运行时，每次调用都建立独立的激活，用一块称为**帧**的存储区域保存这次调用的局部状态。父调用发出递归请求时，还要指定**续算**，即收到子结果后要继续执行的操作。在阶乘图中，这个操作是父帧中的乘法。见 Gao 与 Dennis《Dataflow Model of Computation》§1.4–1.4.2，印刷页 43–44。

## 从子调用返回到哪次乘法？

取非负整数阶乘。下图只需一份代码。M 是所有非基例调用共用的乘法节点，返回目的由调用时指定的父帧和输入位置决定。

```text
进入 F(n)，测试 n
├ n=0 → 常量 1 → 直接返回
└ n>0 → 保存 n，调用 F(n−1)
        ↓ 子结果送回本帧的 M
        ┌ 可合成超节点的顺序子图
        │ 取本帧 n
        │ 在 M 相乘
        └ 返回乘积
```

在图中选择外部调用者的入口。静态表从同一初态分成两段，每次只沿所选入口的行往下读。问号表示本帧仍在等子结果。

![选择外部调用者传入的 n，跟踪基例的 1 送到哪一帧。](@asset/recursive-frame-return/trace.zh.html?instance=recursive-frame-return)

| 事件 | 活跃帧 | 同一乘法节点 M 的各次执行 | 本步返回目的 |
| --- | --- | --- | --- |
| 选择入口 | ∅ | — | — |
| F(2) · 外部建立 A | A(n=2) | A: 2×? | — |
| F(2) · A 建立 B | A(n=2), B(n=1) | A: 2×? · B: 1×? | — |
| F(2) · B 建立 C | A(n=2), B(n=1), C(n=0) | A: 2×? · B: 1×? | — |
| F(2) · C 将基例值送给 B | A(n=2), B(n=1) | A: 2×? · B: 1×1 | C → B.M: 1 |
| F(2) · B 将乘积送给 A | A(n=2) | A: 2×1 | B → A.M: 1 |
| F(2) · A 返回 2 | ∅ | — | A → 外部调用者: 2 |
| F(1) · 外部建立 B | B(n=1) | B: 1×? | — |
| F(1) · B 建立 C | B(n=1), C(n=0) | B: 1×? | — |
| F(1) · C 将基例值送给 B | B(n=1) | B: 1×1 | C → B.M: 1 |
| F(1) · B 返回 1 | ∅ | — | B → 外部调用者: 1 |

以 F(2) 为入口时，B 保存的 1 是 A 传入的参数 2−1，后来 C 送回的 1 是 F(0) 的常量。两者在 B 帧的 M 相乘，乘积回到 A，A 再乘自己的 2。若外部直接调用 F(1)，B 保存的参数 1 来自外部，乘积也直接交还外部。这样就省去了 A 帧和一次 2×1。

## 三种设计把边界放在哪里？

**Rumbaugh 的递归程序图。** 一个活动处理器一次运行一个过程激活。父调用执行 Apply 时，另一个处理器为子调用初始化局部状态并保存指向调用者的指针，子调用据此送回结果。见 Gao 与 Dennis《Dataflow Model of Computation》§1.4.1，印刷页 43–44。

**McGill 的调用帧。** 内存覆盖管理器为调用分配帧，将基址交给数据流指令调度单元（DISU）。此调用的令牌都带这个基址。帧保存同步计数和局部变量。同一条 M 指令给出固定的 n 偏移，流水指令处理单元（PIPU）将令牌的基址加到该偏移上。用 B 的基址读出 1，改用 A 的基址便读出 2。见 Gao 与 Dennis《Dataflow Model of Computation》§1.4.2，印刷页 44。DISU 跟踪节点间的依赖并启动就绪指令，PIPU 接收调度信号、执行指令。[Monti，硕士论文第 2 章，PDF 第 28 页及图 2.6–2.7](https://www.collectionscanada.ca/obj/thesescanada/vol1/QMM/TC-QMM-60009.pdf#page=28)

**Super-Actor Machine 的超节点。** 编译器将多个节点合成一个可顺序执行的超节点，减少跨边界的同步。上图括起的三个操作是这种划分的教学示例。子结果就绪后，一次调度可启动取 n、乘法和返回这串操作。见 Gao 与 Dennis《Dataflow Model of Computation》§1.4.3，印刷页 44 起。
