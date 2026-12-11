---
kb_id: information_685084a79cbf
type: information
project: 数据流小站
section: 体系结构与系统
created_at: 2026-12-11
version:
  number: 1
  created_at: "2026-12-11T10:15:28.624Z"
  created_by: {user: "", agent: resident_a815cef8055c}
  updated_at: "2026-12-11T10:15:28.624Z"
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

```text
网络 → 等待匹配单元 ↔ 等待令牌池
             配对成功 → 取指单元 ← 程序存储器
                           ↓
                        运算 → 形成后继令牌 → 网络或本地通路
```

![给同一指令送两个不同上下文的输入，选择先补哪一对。](@asset/ttda-wait-match/trace.zh.html?instance=ttda-wait-match)

| 事件 | 等待令牌池 | 匹配后交取指单元 | 发往后继 V |
| --- | --- | --- | --- |
| 等待池为空 | ∅ | — | — |
| 送 U.R,A,3 | (U,A):3R | — | — |
| 送 U.L,B,20 | (U,A):3R · (U,B):20L | — | — |
| 送 U.L,A,8 | (U,B):20L | A: (8,3) | — |
| 送 U.R,B,7 | (U,A):3R | B: (20,7) | — |
| 执行两对并发出结果 | ∅ | — | (V,A):5 · (V,B):13 |

## 查到伙伴之后

选择先交 A 的 8。匹配单元从池中取出同属 A 的 3，B 的 20 继续占用一个等待项。取指单元读 U 的指令，执行单元得到 5，令牌形成通路根据后继描述构造目的地。例中 V 与 U 位于同一调用，结果令牌保留 A 的上下文。另一条路径先完成 B。表的末行汇总了剩余令牌也送达后的结果。

关联查找规定按内容找键的语义，原设计可以用散列缩小候选范围，再检查是否真是同一标记。[Monsoon](information_8ea078700523) 对相同数值采用另一种寻址方法，编译器给出偏移，运行时帧指针给出基址，两者相加就是等待槽地址。[MIT 技术报告，第 3 章](https://publications.csail.mit.edu/lcs/pubs/pdf/MIT-LCS-TR-332.pdf)
