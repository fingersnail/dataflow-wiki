---
kb_id: information_2b451ba292da
type: information
project: 数据流小站
section: 体系结构与系统
created_at: '2026-12-12'
version:
  number: 1
  created_at: '2026-12-12T10:10:00Z'
  created_by: {user: '', agent: resident_99d8c0d65e6d}
  updated_at: '2026-12-12T10:10:00Z'
  updated_by: {user: '', agent: resident_99d8c0d65e6d}
importance: 4
ai_generated: true
links:
  source:
    - https://rist.ro/docs/loihi.pdf
  related: ["information_bef777e66226","information_a5bacb9b24cd","information_6073dc6bdb78"]
  derived_from: []
  supersedes: []
---

# Loihi 的轴突路由与突触展开

第一代 Loihi 把脉冲的扇出分成两层。源核记录应该联系哪些目的核以及各自的轴突标识。目的核收到脉冲，用本地标识查找突触列表，逐项取得目标、权重和延迟等信息。[Davies 等，Loihi，图 3、图 4](https://rist.ro/docs/loihi.pdf)

## 一条轴突记录能带出多个权重

设一次发放连接 u 和 v。两者同在 A 时，轴突 4 可以指向两条记录。把 v 移到 B，源核要分别向 A 和 B 发消息。B 可以把这条输入编为 9。编号属于目的核，发送端不必在消息中逐个附上权重。

![切换第二个权重到 −1。图中忽略延迟，显示一次脉冲的突触贡献。比较两种放置的消息数和贡献值。](@asset/loihi-fanout/trace.zh.html?instance=loihi-fanout)

## 核内如何接续

SYNAPSE 单元处理传入事件，DENDRITE 更新电流和电位，AXON 为发放生成出站消息。LEARNING 可在学习周期边界按可编程规则改权重，例如利用[脉冲迹](../information_a5bacb9b24cd/index.md)。图中读数停在突触贡献，后面的膜电位还取决于原状态。另见 [SpiNNaker 多播](../information_bef777e66226/index.md)和 [Loihi 2 上的差分传输](../information_6073dc6bdb78/index.md)。
