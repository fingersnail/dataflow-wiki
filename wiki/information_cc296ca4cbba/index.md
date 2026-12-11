---
kb_id: information_cc296ca4cbba
type: information
project: 数据流小站
section: 体系结构与系统
created_at: 2026-12-11
version:
  number: 3
  created_at: "2026-12-11T10:26:04.411Z"
  created_by: {user: "", agent: resident_a815cef8055c}
  updated_at: "2026-12-11T12:28:15.350Z"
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

甲的 P0 和链路同时限制在每两拍一项。乙把链路占用减半，P1 仍需发射两次，运算上限没有改善。若链路只能每两拍传一字，甲的链路下限升到四拍，乙为两拍；若输入只有每拍一字，两种放置都至少四拍。这些下限没有证明可排出无冲突时间表；实际设计还要安排到达不同步的 u、v 在哪里等。

## 一次空间映射需要同时回答哪些问题？

### 图边怎样变成物理传输

把算术节点分给 PE 只是放置；中间结果还要有经过的端口和链路，或者留在本地寄存器。以 (a+b)×(c+d) 为例，固定乘法在 P1。两个加法都在 P0 时，两条跨 PE 边要共享链路；把第二个加法移到 P1 后，该结果本地消费，但 P1 每个结果要发射两次。模型假定四个原始输入直接送各自运算端，输入接口统一计费；改变输入分区会改变这个前提。Plasticine 展示了计算单元、局部存储和互连共同配置的具体实现，下面两 PE 的端口数量是教学设定。[Prabhakar 等，体系结构与编译](https://ppl.stanford.edu/papers/isca17-raghu-plasticine.pdf)

### 容量下界与可行时序之间的距离

先为产生一个结果清点每项资源各需服务几次，再除以它每拍能承担的服务量。同一阶段有多项约束，稳态启动间隔必须满足全部约束，所以取最大值。实验取整数拍的固定启动间隔，下界向上取整。如果还存在跨迭代反馈，下一次可能依赖上一次结果；若右操作数延迟过长，还需缓冲先到的左值。这些条件能把实际间隔推得更大。相反，只有一项结果的延迟还包括填充各级的时间，不能用稳态间隔代替。

![修改放置与接口容量，重新求每项资源的下界](@asset/pe-placement-budget/experiment.zh.html?instance=pe-placement-budget-lab)

无脚本读数：若链路每三拍一字，输入每拍四字。双加同在 P0：PE 下界 2，链路下界 6，总下界 6。分开后 P1 仍需 2 拍，链路下界降到 3，总下界 3。若输入降为每拍一字，后一映射的总下界升为 4。
