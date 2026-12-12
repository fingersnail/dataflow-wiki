---
kb_id: information_f74d676edad5
type: information
project: 数据流小站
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
    - https://web.stanford.edu/group/brainsinsilicon/documents/09_conf_IEEE_DI_AER.pdf
  related: ["information_a474289bc0b5","information_bef777e66226"]
  derived_from: []
  supersedes: []
---

# 地址事件表示（AER）

地址事件表示（AER）用发送端口的地址标识一次事件。多个端口共用一条物理链路，接收端按地址恢复逻辑通道。地址回答哪个端口发出了事件，同一个地址可以连续出现多次。[A Delay-Insensitive Address-Event Link，第 I 节](https://web.stanford.edu/group/brainsinsilicon/documents/09_conf_IEEE_DI_AER.pdf)

## 同时请求，依次传输

设源 1 和 3 同时发出请求。专线可以各送一次。若共享链路每轮只接收一个地址，仲裁器先选 1，源 3 就要保留请求。接收端译出 1 后，下一轮才收到 3。先后顺序包含仲裁的影响，不能据此推断哪个源先激活。

![更换优先源，在第一次交付时读出仍在等待的地址。图中假定没有丢包，接收端总能接收。](@asset/address-events/trace.zh.html?instance=address-events)

## 地址与时间

[视觉事件](../information_a474289bc0b5/index.md)可以把像素位置与极性编码进地址。若接收端直接用到达时刻代表发生时刻，突发排队会带来时间偏差。保留源时间戳需要额外信息。[SpiNNaker](../information_bef777e66226/index.md) 还利用事件携带的键决定一条消息该走哪些分支。
