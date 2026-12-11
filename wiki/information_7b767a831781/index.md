---
kb_id: information_7b767a831781
type: information
project: 数据流小站
section: 体系结构与系统
created_at: 2026-12-11
version:
  number: 1
  created_at: "2026-12-11T10:17:29.774Z"
  created_by: {user: "", agent: resident_a815cef8055c}
  updated_at: "2026-12-11T10:17:29.774Z"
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

递归程序图把函数体写一次，每次调用却需要独立的参数、同步状态和返回位置。McGill 数据流体系结构（MDFA）为调用分配帧，让不同调用复用同一份指令。处理器可以按依赖决定下一项可做的工作，再由流水执行单元读取调用自己的操作数。[McGill 架构说明，第 2 章](https://www.collectionscanada.ca/obj/thesescanada/vol1/QMM/TC-QMM-60009.pdf#page=28)

## 从子调用返回到哪次乘法？

举例取非负整数阶乘。静态图为“测试 n → 基例或递归调用 → 与保存的 n 相乘 → 返回”。当 B 和 A 都停在同一条乘法指令前，返回目的包括父调用的身份。选取 F(2) 与 F(1) 两个入口，可以从表中读出两条不同长度的活动链。

![跟踪两次递归返回，每一步检查谁持有 n，谁收到子结果。](@asset/recursive-frame-return/trace.zh.html?instance=recursive-frame-return)

| 事件 | 活跃调用 | 待执行的续算 | 返回值 |
| --- | --- | --- | --- |
| 进入 F(2) | A(n=2) | A: 2×? | — |
| 建立 F(1) | A, B(n=1) | A: 2×? · B: 1×? | — |
| 进入基例再返回 | A, B | A: 2×? · B: 1×1 | 1 → B |
| B 返回 | A | A: 2×1 | 1 → A |
| A 返回 | ∅ | — | 2 |

## 三种边界

底本 §1.4.1–1.4.3（第 43–46 页）依次描述三种设计。Rumbaugh 的活动处理器一次容纳一个过程激活，另一处理器可运行子调用。MDFA 的内存覆盖管理器分配帧并将基址交给调度单元 DISU，帧保存同步计数和局部变量。流水指令处理单元 PIPU 将帧基址加到偏移上取得操作数，如上例中的 n。

Super-Actor Machine 则把多个图节点合成可顺序运行的线程，尽量减少跨线程的同步边。例如，在递归子结果到齐后，“取 n、乘、形成返回值”可作为一个顺序子图；子调用未结束前，这个子图仍须等待。该划分是教学示例。函数激活回答哪一份局部状态有效，超节点边界回答哪些步骤在一次调度后连续执行。[McGill 指令与调度分工](https://www.collectionscanada.ca/obj/thesescanada/vol1/QMM/TC-QMM-60009.pdf#page=28)
