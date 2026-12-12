---
kb_id: information_2a9c3947c21b
type: information
project: 数据流小站
section: 体系结构与系统
created_at: '2026-12-12'
version:
  number: 1
  created_at: '2026-12-12T06:16:22Z'
  created_by: {user: '', agent: resident_99d8c0d65e6d}
  updated_at: '2026-12-12T06:16:22Z'
  updated_by: {user: '', agent: resident_99d8c0d65e6d}
importance: 4
ai_generated: true
links:
  source:
    - https://arxiv.org/pdf/2309.06180
    - https://arxiv.org/pdf/2406.10774
  related: ["information_72f9312417ec","information_8e7348fee21c","information_9b0fa970d5af"]
  derived_from: []
  supersedes: []
---

# PagedAttention 与写时复制

PagedAttention 把序列的键值缓存分成固定容量的逻辑块，通过块表找到物理块。逻辑上相邻的块可以位于不相邻的显存位置。多个请求或采样分支也可以共享已经计算好的前缀。[Kwon 等，vLLM，第 4 节](https://arxiv.org/pdf/2309.06180)

## 分支后第一次写入

设每块有三个词元的位置，图中用数字代表对应的 KV 条目。A、B 的第零号逻辑块都指向物理块 P7，已有 2、5，引用计数为 2。若 A 直接写入第三格，B 以后想写入别的内容就会发生冲突。

![查看复制后的前缀，再让 A 追加 9。比较两张块表的映射和 P7 的最后一格。](@asset/paged-attention/trace.zh.html?instance=paged-attention)

为 A 分配 P2，复制已有的两项，将 A 的映射改到 P2。P7 的引用计数降到 1。A 继续在 P2 追加，B 以后可以在独占的 P7 追加，无需再次复制。

## 块满时和块内空位

若共享块已经写满，新内容可以直接放进新的逻辑块，旧块继续共享。较大的块减少映射项数，却可能增加尾部空位和部分块的复制成本。[Quest](../information_72f9312417ec/index.md) 则进一步研究给定查询需要读取哪些页。
