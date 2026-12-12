---
kb_id: information_6073dc6bdb78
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
    - https://arxiv.org/pdf/2505.06417
  related: ["information_2b451ba292da","information_a474289bc0b5","information_70a8362ad307"]
  derived_from: []
  supersedes: []
---

# Loihi 2 上的 Sigma-Delta 神经网络

Sigma-Delta 神经网络把变化量传到下一层，接收端将变化量累加回本地状态。在 Loihi 2 的一种实现中，神经元用微码完成整流和定点缩放，并能让一个事件携带有符号的变化量。[Brehove 等，Sigma-Delta Neural Network Conversion on Loihi 2，图 1](https://arxiv.org/pdf/2505.06417)

## 发送端记住了哪个值

设两端从 0 开始，发送端用当前激活减去上次已传达的值。绝对差严格大于阈值才发送并更新参考。输入为 4、5、2，阈值为 1 时，第二帧不发送，接收端仍保存 4。第三帧要发 2−4=−2，若直接取相邻帧之差 −3，接收端就会错误地得到 1。

![把末值改为 6。连续两次增加 1，累计到哪一帧才足以越过阈值？∅ 表示本帧没有传输。](@asset/sigma-delta-loihi/trace.zh.html?instance=sigma-delta-loihi)

## 少传一次意味着什么

这个标量例子假设可靠交付，省略量化。与[事件相机](../information_a474289bc0b5/index.md)类似，参考值会影响下一次判断。较大的阈值减少通信，也可能让后续层依据过时的状态计算。比较[有效操作数](../information_70a8362ad307/index.md)时还要区分二值脉冲和带数值的事件。
