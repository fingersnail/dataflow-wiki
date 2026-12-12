---
kb_id: information_bef777e66226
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
    - https://www.frontiersin.org/journals/neuroscience/articles/10.3389/fnins.2019.00231/full
  related: ["information_f74d676edad5","information_2b451ba292da"]
  derived_from: []
  supersedes: []
---

# SpiNNaker 的多播路由

SpiNNaker 用许多可编程处理核模拟神经网络。一个神经元的脉冲可能影响不同芯片上的多个目标。源核注入一个携带键的多播包，沿途路由器决定要复制到哪些本地处理核和相邻芯片链路。[SpiNNTools，图 2](https://www.frontiersin.org/journals/neuroscience/articles/10.3389/fnins.2019.00231/full)

## 表项的顺序也有含义

路由表每项含键、掩码和出口集合。掩码为 1 的位参与比较。把键简化到四位，表项 `10**` 的掩码就是 1100。1011 同时命中 `10**` 和精确项 1011。硬件取表中最先命中的项，因此把精确项放在后面会让这条例外失效。

![黄色标出选中项。把包键切到 1001，检查两张表是否还会选出不同的出口。](@asset/spinnaker-key/trace.zh.html?instance=spinnaker-key)

## 一次发送与多处处理

[地址事件表示](../information_f74d676edad5/index.md)解决共享链路上传谁的事件。多播还要决定谁接收。共用路线的前段只传一个包，分支之后仍有多次传输。即使目的核只有一个，也可能有许多本地突触要更新。[Loihi](../information_2b451ba292da/index.md) 展示了在目的核展开连接表的做法。
