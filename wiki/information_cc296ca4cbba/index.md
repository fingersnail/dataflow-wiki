---
kb_id: information_cc296ca4cbba
type: information
project: 数据流小站
section: 体系结构与系统
created_at: 2026-12-11
version:
  number: 1
  created_at: "2026-12-11T10:26:04.411Z"
  created_by: {user: "", agent: resident_a815cef8055c}
  updated_at: "2026-12-11T10:26:04.411Z"
  updated_by: {user: "", agent: resident_a815cef8055c}
importance: 5
ai_generated: true
links:
  source:
    - https://ppl.stanford.edu/papers/isca17-raghu-plasticine.pdf
  related: ["information_8f7096e24c31"]
  derived_from: []
  supersedes: []
---

# 空间数据流处理器的设计方法

空间数据流处理器把程序图的运算放在处理单元（PE）上，把中间结果沿配置的片上路径传给消费者。决定一次映射是否合适，既要数每个 PE 的运算，还要数每条链路和每个存储接口需要搬多少字。两个放置产生相同结果，可能由不同资源限制吞吐。[Prabhakar 等，Plasticine 的计算、存储与互连设计](https://ppl.stanford.edu/papers/isca17-raghu-plasticine.pdf)

## 一个乘法的两个生产者放在哪里？

算例每个结果消耗四个独立输入字，输入可直接送到所需 PE，输出有独立通道。假设 P0、P1 都可做加法或乘法，每拍各发射一项，两者之间的单向链路每拍一字。本地的中间量可保存在 PE 内。初始存储接口每拍供四字。映射甲为 P0=[u,v]、P1=[w]，映射乙为 P0=[u]、P1=[v,w]。乙让 v 留在 P1，只让 u 过链路。

对任一资源，把每个结果的需求除以该资源每拍的容量，即得到它对启动间隔的下限。以下数值忽略填充和缓冲冲突。

![同一张图换一种放置，再收紧存储带宽，找出吞吐上限。](@asset/pe-placement-budget/trace.zh.html?instance=pe-placement-budget)

| 事件 | 最忙 PE 的工作 | 共享链路需求 | 每结果最少周期 |
| --- | --- | --- | --- |
| 固定图及数据量 | 2 ADD + 1 MUL | 依放置而定 | — |
| 两次加法放在 P0 | 2 ADD / result | 2 words / result | max(2,2,1)=2 |
| 在 P1 就地算 v 和 w | 1 ADD + 1 MUL / result | 1 word / result | max(2,1,1)=2 |
| 将输入限为每拍一字 | 2 ops / result | 1 or 2 words / result | max(2,≤2,4)=4 |

## 下限能解释什么？

甲的 P0 和链路同时限制在每两拍一项。乙把链路占用减半，P1 仍需发射两次，运算上限没有改善。若链路只能每两拍传一字，甲的链路下限升到四拍，乙为两拍；若输入只有每拍一字，两种放置都至少四拍。这些下限没有证明可排出无冲突时间表；实际设计还要安排到达不同步的 u、v 在哪里等。Gao 与 Dennis《Dataflow Model of Computation》§4.2（第 214–219 页）分别讨论计算、互连和存储的设计。
