---
kb_id: information_30f0016dda22
type: information
project: 数据流小站
section: 体系结构与系统
created_at: 2026-12-11
version:
  number: 3
  created_at: "2026-12-11T10:26:51.204Z"
  created_by: {user: "", agent: resident_a815cef8055c}
  updated_at: "2026-12-11T12:28:54.383Z"
  updated_by: {user: "", agent: resident_a815cef8055c}
importance: 5
ai_generated: true
links:
  source:
    - https://doi.org/10.1007/s42514-019-00015-7
    - https://link.springer.com/article/10.1007/s42514-019-00015-7/figures/2
    - https://link.springer.com/article/10.1007/s42514-019-00015-7/figures/3
    - https://www.academia.edu/98365918/Applying_CNN_on_a_scientific_application_accelerator_based_on_dataflow_architecture
  related: ["information_8f7096e24c31"]
  derived_from: []
  supersedes: []
---

# 中科院计算所 SPU 科学计算处理器

中科院计算所团队提出的 Scientific Processing Unit（SPU）面向科学计算，将计算核的数据流图映射到一组处理单元（PE）。上下文是这张图在一组具体输入上的一次完整执行。图中的乘法和加法可以驻留在各自的 PE，多组独立输入分别流经同一组运算。[叶晓春等，论文摘要](https://doi.org/10.1007/s42514-019-00015-7)；[§3.2，图 3，印刷页 181](https://link.springer.com/article/10.1007/s42514-019-00015-7/figures/3)。

[独立图文页（含静态机制图和分步示例）](index.html)

## 启动时，数据和指令分别装到哪里？

主控 CPU 配置直接存储器访问（DMA）控制器，由 DMA 在片外主存和片上暂存存储器（SPM）之间成批搬运。SPM 中的数据缓冲 Dbuf 保存输入和结果；配置用的 Cbuf 保存将要分发给 PE 的指令和局部寄存器初值。CPU 请求启动后，微控制器 MicC 通过片上网络把 Cbuf 中的内容装入目标 PE。[叶晓春等，§3.1，图 2，印刷页 180–181](https://link.springer.com/article/10.1007/s42514-019-00015-7/figures/2) · [同文正文](https://www.academia.edu/98365918/Applying_CNN_on_a_scientific_application_accelerator_based_on_dataflow_architecture)

以下算例只启动一个上下文 C，求 3 × 4 + 2。把 3、4 作为输入数据，把常量 2 作为 PE1 的寄存器初值。沿两条路径可以分别追到乘数的来源和加法指令的来源。

1. **输入与结果**　主存 → DMA → Dbuf。PE0 取 3、4，乘积 12 从 PE0 直达 PE1。PE1 加 2 后将 14 写入 Dbuf 的输出位置，随后 DMA 可将结果搬回主存。
2. **指令与初值**　主存 → DMA → Cbuf。MicC 将乘法指令送入 PE0 的指令缓冲，将加法指令及寄存器初值 2 分发到 PE1。

## PE0 在哪里判断乘法可否发射？

运行时，PE0 的操作数缓冲保存 C 的 3、4。PE 内的发射控制器检查相应指令的输入是否已到齐，就绪指令经译码后进入运算单元。正向网传递操作数，反向网传递控制信号。[§3.1–3.2，印刷页 180–181、图 2–3](https://www.academia.edu/98365918/Applying_CNN_on_a_scientific_application_accelerator_based_on_dataflow_architecture)

为单独观察背压，算例给 PE1 的乘积入口设一个接收名额。可以先保留名额，再释放；也可以开始就开放。PE0 的两个输入都有效且名额开放时，乘法才可发射。释放名额只改变许可，C 在 PE1 的操作数仍是 (?, 2)；问号表示本上下文还缺乘积。计数“已完成/预期”仅统计本任务的 C。

![从后继满或可接收开始，分别观察解除背压、投递 12、写回 14 时的状态。](@asset/ict-spu-context/trace.zh.html?instance=ict-spu-context)

| 事件 | PE0 乘法 | PE1 加法 · 接收口 | Dbuf 输出 | 完成/预期 |
| --- | --- | --- | --- | --- |
| 配置 C | 3, 4 已到 | ?, 2 · 待选 | — | 0/1 |
| 暂时保留接收名额 | 3, 4 · 等待 | ?, 2 · 满 | — | 0/1 |
| 腾出名额，或从初态直接开放 | 3, 4 · 可发射 | ?, 2 · 可接收 | — | 0/1 |
| 发射并投递乘积 | 3 × 4 → 12 | 12, 2 · 已收到 | — | 0/1 |
| 加法写回，末指令通知 MicC | — | 12 + 2 → 14 | 14 | 1/1 |

## MicC 何时向主机报告结束？

MicC 收到各上下文的结束消息，在预期上下文全部结束后通知 CPU。图中把 C 的最后两项动作合在终帧：先把 14 写入 Dbuf，再通知 MicC，计数从 0/1 变为 1/1。中间乘积 12 只完成了一次 PE 间传递。[§3.1，印刷页 180–181，MicC 与 DMA 段](https://www.academia.edu/98365918/Applying_CNN_on_a_scientific_application_accelerator_based_on_dataflow_architecture)

## 多个上下文共用接收槽

若 PE0 覆写一个仍存有前次乘积的单槽，PE1 会丢失输入。实验用有界队列表示 PE1 的可用上下文槽，假设回收信号即时到达。每拍至多产生一个乘积，PE1 按设定间隔消费一个旧项；同拍先消费再生产。增加槽数能吸收短时突发，但在持续输入下，平均完成率最终受慢的一端限制。数字是这个有限模型的记账结果，不包含真实互连延时、DMA 重叠或论文的基准负载。

![改变下游槽数和消费速率，寻找乘法停发的拍](@asset/ict-spu-context/experiment.zh.html?instance=ict-spu-context-lab)

无脚本读数：四个上下文的结果为 14、18、22、26。一个目的槽、每三拍消费一次时：拍 0 发 C0，拍 1、2 因槽满停发，拍 3 消费 14 并发 C1。增加第二槽让拍 1 能先接 C1，仍只能在拍 3、6、9、12 消费。
