---
kb_id: information_7972964b9d93
type: information
project: 数据流小站
section: 体系结构与系统
created_at: 2026-12-11
version:
  number: 1
  created_at: "2026-12-11T10:24:49.216Z"
  created_by: {user: "", agent: resident_a815cef8055c}
  updated_at: "2026-12-11T10:24:49.216Z"
  updated_by: {user: "", agent: resident_a815cef8055c}
importance: 5
ai_generated: true
links:
  source:
    - https://udspace.udel.edu/bitstream/19716/21768/1/ArteagaMolina_udel_0060D_12852.pdf
    - https://www.capsl.udel.edu/pub/doc/theses/master/Suetterlein-master.pdf
  related: ["information_d778dcca2a51"]
  derived_from: []
  supersedes: []
---

# DynAX 与 SWARM 运行时

DynAX 是研究在大规模异构系统上表达并发、局部性和资源需求的项目。书稿将它与 ET International 开发的运行时 SWARM（SWift Adaptive Runtime Machine）联系起来。研究目标包括编程模型、编译器和调度。可以实际追踪的一项软件操作是，一组共同完成工作的 codelet 怎样告诉发起方“结果可用”或“工作已取消”。参见 Gao 与 Dennis《Dataflow Model of Computation》§3.4，第 184–194 页。[Arteaga Molina，§2.2.3](https://udspace.udel.edu/bitstream/19716/21768/1/ArteagaMolina_udel_0060D_12852.pdf#page=46)

## 一个块的完成通知

SWARM 用 codelet complex 表示协作完成一个任务的一组 codelet。发起方使入口 codelet 就绪，交给它输入和可选的 chain 实例。这个实例描述工作结束后怎样继续。需要跨多个 codelet 的局部信息可以留在私有上下文中。下图把同一个块的成功与失败作为两条备选路径。[Suetterlein，第 6 章](https://www.capsl.udel.edu/pub/doc/theses/master/Suetterlein-master.pdf#page=104)

![选择成功或取消，观察哪个后继取得控制。](@asset/swarm-chain/trace.zh.html?instance=swarm-chain)

| 事件 | 发起方 | 复合任务 | 延续对象 |
| --- | --- | --- | --- |
| 建立延续对象 | 保持输入有效 | — | run / cancel |
| 启动入口 codelet | 等待结果 | 处理块 A | 待用 |
| 正常结束 | 接收结果 | 完成 | run |
| 遇错取消 | 收到取消 | 终止 | cancel |
| 消费延续 | 可处理后续工作 | — | 已消费一次 |

## 与 DARTS 对照哪一步？

在这个 SWARM 例子里，运行或取消 chain 是工作协议，具体哪条线程执行后继由运行时选择。locale 描述工作与存储的放置范围，就绪任务可在相应调度器等待。[DARTS](information_d778dcca2a51) 也需把就绪工作交给线程，但其 threaded procedure 和 codelet 队列提供了另一种组织上下文与分派工作的方式。SWARM 的 chain 不能直接解释为 DARTS 的依赖计数。

书目 [159] 是 codelet 模型技术备忘录，[160] 讨论模型实现。二者为项目背景；上表分支约定来自书稿 §3.4 的 SWARM chaining 描述。图中的两条路径不构成系统性能测试。
