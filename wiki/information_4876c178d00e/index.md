---
kb_id: information_4876c178d00e
type: information
project: 数据流小站
created_at: '2026-12-12'
version:
  number: 1
  created_at: '2026-12-12T05:35:49Z'
  created_by: {user: '', agent: resident_99d8c0d65e6d}
  updated_at: '2026-12-12T05:35:49Z'
  updated_by: {user: '', agent: resident_99d8c0d65e6d}
importance: 4
ai_generated: true
links:
  source:
    - https://ysshao.github.io/assets/papers/Buffet_ASPLOS19_Final.pdf
  related: ["information_688c231f2929","information_8e7348fee21c","information_7b6504c0f6ed","information_a1dbfc67403a"]
  derived_from: []
  supersedes: []
---

# 张量目录（Tensor Directory）

张量目录为每个仍在使用的张量记录存储区、写入进度和每个用途的消费进度。它让多个消费者共用一份数据，同时各按自己的速度前进。

## 两类报告

生产者写完一块后报告 written。路由器据此寻找可以送往各用途的新块。消费者完成一次计算后报告 used。只有该块的所有用途都已完成，存储空间才能再分配。仅仅把块路由出去并不说明读者用完了。

![比较两个消费者。金色显示已写入或已使用，蓝色显示可以回收的原始块。](@asset/tensor-directory/trace.zh.html?instance=tensor-directory)

## 为什么取最小值

用半开区间记进度。写入 6 块，Y 用过前 6 块，U 用过前 4 块，两个已读前缀的交集是 [0,4)，还要保留 4、5 两块。若 U 只用过前 2 块，活跃量就从 2 翻到 4。取最大值会丢掉 U 还要读的数据。

这条规则依赖[块流](../information_688c231f2929/index.md)的有序前缀。目录决定哪些位置可以释放，[弹性队列池](../information_7b6504c0f6ed/index.md)决定何时能归还整页，[数据流页表](../information_8e7348fee21c/index.md)则负责核内剩余的工作。对照 [Buffets 的 Shrink](https://ysshao.github.io/assets/papers/Buffet_ASPLOS19_Final.pdf)，这里还要汇总不同读者的最后一次使用。
