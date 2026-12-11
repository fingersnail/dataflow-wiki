---
kb_id: information_685084a79cbf
type: information
project: 数据流小站
section: 体系结构与系统
created_at: 2026-12-11
version:
  number: 2
  created_at: "2026-12-11T10:15:28.624Z"
  created_by: {user: "", agent: resident_a815cef8055c}
  updated_at: "2026-12-11T10:50:37.861Z"
  updated_by: {user: "", agent: resident_a815cef8055c}
importance: 5
ai_generated: true
links:
  source:
    - https://www.cs.cmu.edu/~15740-f20/papers/arvind90.pdf
    - https://publications.csail.mit.edu/lcs/pubs/pdf/MIT-LCS-TR-332.pdf
  related: ["information_8ea078700523"]
  derived_from: []
  supersedes: []
---

# MIT 带标记令牌数据流架构与关联查找

MIT 的带标记令牌数据流架构（TTDA）让同一条指令同时服务不同的调用。进入处理单元的令牌既携带数值，也标出指令目的地和动态上下文。等待匹配单元（wait-match unit）按标记寻找伙伴。两次调用都需要减法指令 U 时，仅仅都指向 U 还不足以凑成一对。[Arvind 与 Nikhil，处理单元的主流水线](https://www.cs.cmu.edu/~15740-f20/papers/arvind90.pdf#page=15)

## 一枚令牌在哪一站停下来？

以同一处理单元、同一次循环编号为前提，把查找键简写为（U，调用）。L 和 R 表示目的端口，保留操作数的左右次序。图中的 A 算 8−3，B 算 20−7。单输入指令可以通过等待匹配站继续取指；双输入指令缺伙伴时，令牌留在池中。

1. 网络 → 等待匹配单元 ↔ 等待令牌池。
2. 配成一对的操作数 → 取指单元从程序存储器读 U。
3. 执行 U → 形成结果令牌 → 路由到后继 V。

[TTDA 技术报告，§3.1，第 30–31 页，图 3-1](https://publications.csail.mit.edu/lcs/pubs/pdf/MIT-LCS-TR-332.pdf#page=38)

读到共同起点后，**只选 A①–A③ 或 B①–B③**，再看合流行。两条路径都从 A 的 3 和 B 的 20 同时等待开始。结果栏累计已发出的令牌。每条路径都选取一种合法时序，让先配好的一对在另一输入到达前完成。

![两项都在等待时，任选一个迟到输入。比较候选的完整键，观察哪一项留下。](@asset/ttda-wait-match/trace.zh.html?instance=ttda-wait-match)

| 事件 | 等待令牌池 | 匹配后交取指单元 | 已发往 V（累计） |
| --- | --- | --- | --- |
| 等待池为空 | ∅ | — | — |
| 送 U.R,A,3 | (U,A):3R | — | — |
| 共同起点 · 送 U.L,B,20 | (U,A):3R · (U,B):20L | — | — |
| A① 送 U.L,A,8 | (U,B):20L | A: (8,3) | — |
| A② 取指、相减、发出 5 | (U,B):20L | — | (V,A):5 |
| A③ 补 U.R,B,7 | ∅ | B: (20,7) | (V,A):5 |
| B① 送 U.R,B,7 | (U,A):3R | B: (20,7) | — |
| B② 取指、相减、发出 13 | (U,A):3R | — | (V,B):13 |
| B③ 补 U.L,A,8 | ∅ | A: (8,3) | (V,B):13 |
| 合流 · 两次执行均已结束 | ∅ | — | (V,A):5 · (V,B):13 |

## 怎样从候选中取走一项？

以晚到的 U.L,A,8 为例。U 是目的指令，A 标识这次调用，L 表明 8 是左操作数。假设散列选出的候选范围恰好包含池中两项，这是一个散列碰撞示意。固定处理单元与迭代后，匹配键简写为（指令，调用）。

| 候选等待项 | 与 (U,A) 比较 | 等待匹配单元的动作 |
| --- | --- | --- |
| (U,B)，左值 20 | 目的指令相同，调用不同 | 留给 B |
| (U,A)，右值 3 | 两个字段均相同 | 取走此项，按端口次序将 (8,3) 交给取指单元 |

散列缩小搜索范围，比较匹配键才能确定伙伴。取指单元随后读 U，执行单元计算 8−3，令牌形成通路将 5 发往上下文 A 的 V。[Arvind 与 Nikhil，Wait-Match Unit，第 314 页](https://www.cs.cmu.edu/~15740-f20/papers/arvind90.pdf#page=15)

[Monsoon](information_8ea078700523) 直接定位等待中的操作数。令牌给出本次调用的帧指针，指令给出槽偏移，两者相加就得到等待地址。[Arvind 与 Nikhil，帧寻址对比，第 317 页](https://www.cs.cmu.edu/~15740-f20/papers/arvind90.pdf#page=18)
