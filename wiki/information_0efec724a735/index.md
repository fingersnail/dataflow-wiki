---
kb_id: information_0efec724a735
type: information
project: 数据流小站
created_at: '2026-12-11'
version:
  number: 2
  created_at: '2026-12-11T10:15:37Z'
  created_by: {user: '', agent: resident_ce392ffef8c0}
  updated_at: '2026-12-11T10:52:34Z'
  updated_by: {user: '', agent: resident_ce392ffef8c0}
importance: 5
ai_generated: true
links:
  source:
    - https://link.springer.com/book/10.1007/978-1-4615-3988-9
  related: ["information_15c41029b68a"]
  derived_from: []
  supersedes: []
---

# 数据流软件流水

同一段程序反复处理输入时，一组数据可以在图的后段运算，下一组同时从前段开始。数据流软件流水利用程序图不同部分之间的这种重叠。每组输入仍须走完自己的依赖路径；重叠改变的是相邻结果出现的间隔。[Gao，*A Code Mapping Scheme for Dataflow Software Pipelining*](https://link.springer.com/book/10.1007/978-1-4615-3988-9)

## 为什么下一组要隔一拍才能进入？

取一条三段链 `F(x)=x+1 → M(u)=2u → H(v)=v−1`。依次输入 1、2、3，分别记为 I1、I2、I3。假设每段各有一个运算单元，每条中间弧只有一个槽；拍长为 τ，节点在拍初检查输入有效及输出空闲，触发在拍内完成，状态到下一拍初才参与下一次检查。输入源随时可供值，输出可直接交给接收者。这个手算例子采用 Gao 与 Dennis《Dataflow Model of Computation》书稿 §1.5.1.2–1.5.1.3 的理想时序假设。

在第 0 拍，F 取 1，将 2 送到 F→M 的槽。第 1 拍初该槽还满着，M 可以取 2，F 却还不能为 I2 写入同一槽。第 2 拍初，该槽已空，H 也收到了 I1 的中间值 4。此时 F 处理 I2，H 同时处理 I1。图中每格是一整拍，表中最后一列是拍末新交付的数值。[容量为一的弧如何释放](../information_15c41029b68a/index.md#static-feedback--ready)

![逐拍推进三组输入，沿同一组读延迟，沿 F 和 H 的行读启动与交付时刻。](@asset/pipeline-iterations/steps.zh.html?instance=pipeline-iterations)

| 时间段 | F | M | H | 拍末结果 |
| --- | --- | --- | --- | --- |
| 0τ → 1τ | I1 | — | — | — |
| 1τ → 2τ | — | I1 | — | — |
| 2τ → 3τ | I2 | — | I1 | 3 |
| 3τ → 4τ | — | I2 | — | — |
| 4τ → 5τ | I3 | — | I2 | 5 |
| 5τ → 6τ | — | I3 | — | — |
| 6τ → 7τ | — | — | I3 | 7 |

## 延迟、启动间隔与吞吐率从哪里读？

沿 I1 横跨三个阶段，从时刻 0 接受到时刻 3τ 交付，**单组端到端延迟**是 3τ。沿 F 的一行读出启动时刻 0、2τ、4τ，**启动间隔**为 2τ。交互图按 F、M、H 的行读，静态表按相应的列读。H 分别在 2τ、4τ、6τ 启动，三个格子的右端标出交付时刻 3τ、5τ、7τ。持续供数后每 2τ 交付一个结果，**稳态吞吐率**为 1/(2τ)。书稿 §1.5.1.3 也用 *latency* 指相邻激活的间隔；这里用“启动间隔”标出这两个端点。

前三组从开始到排空用时 7τ，因此这批的平均速率是 3/(7τ)。若每次等一组全部完成后再接纳下一组，同样三组要 9τ。增多独立输入可以摊薄填充和排空时间；换用可同时读写的缓冲、共享运算单元或带跨迭代依赖的图，则须重新排时间表。
