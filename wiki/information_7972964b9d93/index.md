---
kb_id: information_7972964b9d93
type: information
project: 数据流小站
section: 体系结构与系统
created_at: 2026-12-11
version:
  number: 4
  created_at: "2026-12-11T10:24:49.216Z"
  created_by: {user: "", agent: resident_a815cef8055c}
  updated_at: "2026-12-11T12:26:25.954Z"
  updated_by: {user: "", agent: resident_a815cef8055c}
importance: 5
ai_generated: true
links:
  source:
    - https://modelado.org/DynAX
    - https://udspace.udel.edu/bitstream/19716/21768/1/ArteagaMolina_udel_0060D_12852.pdf
    - https://udspace.udel.edu/server/api/core/bitstreams/0f792429-977e-4d0d-ad25-3840dd6d2a13/content
    - https://patents.google.com/patent/US10620988B2/en
  related: ["information_d778dcca2a51"]
  derived_from: []
  supersedes: []
---

# DynAX 与 SWARM 运行时

DynAX（Dynamically Adaptive X-Stack）是 ET International 牵头的超大规模计算运行时软件研究项目。SWARM 位于其软件栈的运行时层，在应用程序与底层系统之间安排工作。一个 **codelet** 是运行时可调度的一小段工作。程序可以写明它依赖哪些输入，也可以指定它完成时把控制权交给哪个后继。[DynAX 项目介绍](https://modelado.org/DynAX) · [Arteaga Molina，§2.2.3](https://udspace.udel.edu/bitstream/19716/21768/1/ArteagaMolina_udel_0060D_12852.pdf#page=46)

[独立图文页（含静态机制图和分步示例）](index.html)

## 后继是谁？这次调用处理哪一块数据？

SWARM 的 chain 用一对指针描述后继：`NEXT` 指定后继 codelet，`NEXT_THIS` 指向供这次后继执行使用的上下文。设调用者要求对块 A 的 2 和 5 求和，指定 `NEXT = FinishTile`、`NEXT_THIS = ctxA`。这里 ctxA 指向块 A 的上下文，其中记录了结果位置和临时缓冲区。同一段 FinishTile 代码用于另一块时，调用者可以传入另一份上下文。[Suetterlein，§6.1.1，印刷页 92–93](https://udspace.udel.edu/server/api/core/bitstreams/0f792429-977e-4d0d-ad25-3840dd6d2a13/content#page=105) · [Arteaga Molina，§2.2.3，印刷页 31](https://udspace.udel.edu/bitstream/19716/21768/1/ArteagaMolina_udel_0060D_12852.pdf#page=46)

## 同一个后继怎样处理成功和出错？

后继有正常入口 `run`，也可以提供错误处理入口 `cancel`。本例为 FinishTile 实现了两个入口，约定每次调用按求和任务的结果走其中一条路径。这是算例的控制流程。保存结果和释放缓冲区都是该后继的应用逻辑。[Suetterlein，§6.1.1](https://udspace.udel.edu/server/api/core/bitstreams/0f792429-977e-4d0d-ad25-3840dd6d2a13/content#page=105) · [公开专利对 run 与 cancel 两个入口的说明](https://patents.google.com/patent/US10620988B2/en)

![从块 A 的同一次待处理调用出发，选择成功或出错，观察结果位置与临时缓冲区。](@asset/swarm-chain/trace.zh.html?instance=swarm-chain)

| 事件 | 后继 NEXT | 上下文 NEXT_THIS | 已执行入口 | A 的结果位置 | A 的临时缓冲区 |
| --- | --- | --- | --- | --- | --- |
| 等待块 A 的求和任务 | FinishTile | ctxA | — | — | 已分配 |
| 成功：运行 run 并保存 7 | FinishTile | ctxA | run | 7 | 保留 |
| 出错：运行 cancel 并释放缓冲区 | FinishTile | ctxA | cancel | — | 已释放 |

表的后两行都是从待处理状态出发的终态。成功时，`run` 把 7 存到 ctxA 指定的位置，缓冲区留给调用者后续使用。若求和任务在交回有效结果前出错，`cancel` 用同一份 ctxA 找到并释放临时缓冲区，结果位置仍为空。复位会重新建立待处理状态，可以用相同的后继和上下文核对另一条路径。

[DARTS 运行时](information_d778dcca2a51)展示了另一个调度问题：几个工作分别交付所需输入后，哪个线程会领取已就绪的后继。

## 上下文、延续与 locality 的不同作用

### 控制送到同一入口，状态仍应分开

多个异步请求可以共用同一段 FinishTile 指令，却不能把所有结果写入同一个未区分调用的槽。每次 chain 除后继入口外还传递上下文指针；上下文必须活到后继处理完毕。若调用者用一个会反复改写的临时记录来表示三个未完成的请求，即使每个结果值都算对了，按完成次序写入也可能写错块。错误入口同样需要这份身份信息，否则清理可能释放另一请求的缓冲区。[Suetterlein，§6.1.1](https://udspace.udel.edu/server/api/core/bitstreams/0f792429-977e-4d0d-ad25-3840dd6d2a13/content#page=106)

### 执行位置与结果归属

SWARM 的 locale 树描述分层执行资源，调度器可按位置组织工作。决定某个 codelet 在哪里运行，与决定它拿着哪份上下文处理哪项结果，是两个问题。下面的教学模型有两个叶位置，A、C 的结果缓存在位置 0，B 的在位置 1。每次成功写出或错误清理都访问该调用的缓冲区一次。程序可把后继安排在缓冲区所在地，或统一安排到位置 0。实验计数跨位置访问，不模拟实际传输协议。集中调度可能便于管理而增加远端流量；只追求本地性也可能让工作积压在同一处。[同文，§6.1.2](https://udspace.udel.edu/server/api/core/bitstreams/0f792429-977e-4d0d-ad25-3840dd6d2a13/content#page=106)

![交换完成顺序和后继位置，跟踪各块的上下文](@asset/swarm-chain/experiment.zh.html?instance=swarm-chain-lab)

无脚本读数：倒序交付 C、B、A，且 B 出错时，三个调用分别按 ctxC 写 9、按 ctxB 清理、按 ctxA 写 7。终态按块为 7、空、9。全在位置 0 处理需一次跨位置清理。
