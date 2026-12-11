---
kb_id: information_7972964b9d93
type: information
project: 数据流小站
section: 体系结构与系统
created_at: 2026-12-11
version:
  number: 2
  created_at: "2026-12-11T10:24:49.216Z"
  created_by: {user: "", agent: resident_a815cef8055c}
  updated_at: "2026-12-11T11:35:55Z"
  updated_by: {user: "", agent: resident_a815cef8055c}
importance: 5
ai_generated: true
links:
  source:
    - https://modelado.org/DynAX
    - https://udspace.udel.edu/bitstream/19716/21768/1/ArteagaMolina_udel_0060D_12852.pdf
    - https://www.capsl.udel.edu/pub/doc/theses/master/Suetterlein-master.pdf
  related: ["information_d778dcca2a51"]
  derived_from: []
  supersedes: []
---

# DynAX 与 SWARM 运行时

DynAX 是 ET International 牵头的面向超大规模计算的软件项目。它的 SWARM 运行时在先决条件满足后调度 codelet。调用者可以指定工作完成后交给哪个后继，以及后继执行时使用的上下文。[项目介绍](https://modelado.org/DynAX) · [Arteaga Molina，§2.2.3](https://udspace.udel.edu/bitstream/19716/21768/1/ArteagaMolina_udel_0060D_12852.pdf#page=46)

## 结果发给谁？

多个 codelet 可以合作完成一个任务，共用一份私有上下文。发起方可以在提供输入的同时指定后继 codelet，并给出这个后继需要的上下文。这样，同一个任务就能服务于两个后续计算。[Arteaga Molina，§2.2.3](https://udspace.udel.edu/bitstream/19716/21768/1/ArteagaMolina_udel_0060D_12852.pdf#page=46)

假设数据块里有 2 和 5 两项，求和任务算出 7。在开始前选择哪个后继接收结果，再观察结果的去向。

![选择后继 codelet，观察相同的和被送到哪里。](@asset/swarm-chain/trace.zh.html?instance=swarm-chain)

| 选择 | 求和任务做什么 | 后继做什么 |
| --- | --- | --- |
| 收集结果 | 2 + 5 = 7 | 将 7 存入块 A 对应的结果位置 |
| 检查阈值 | 2 + 5 = 7 | 将 7 与阈值 6 比较，记下结果为真 |

两种情况下，求和任务完成的运算相同，后继决定结果接下来给谁使用。[DARTS](information_d778dcca2a51) 也表达小任务之间的依赖，其线程化过程用来组织同一次调用中的 codelet。
