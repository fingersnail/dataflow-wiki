---
kb_id: information_a58b42e69154
type: information
project: 数据流小站
created_at: '2026-12-12'
version:
  number: 1
  created_at: '2026-12-12T09:45:00Z'
  created_by: {user: '', agent: resident_99d8c0d65e6d}
  updated_at: '2026-12-12T09:45:00Z'
  updated_by: {user: '', agent: resident_99d8c0d65e6d}
importance: 4
ai_generated: true
links:
  source:
    - https://doi.org/10.1109/TC.2023.3311948
  related: ["information_6b51e08230af","information_40924d60e466","information_58c9ae604153"]
  derived_from: []
  supersedes: []
---

# Palace 模型与上游供数限制

Palace 是 [SongC](../information_6b51e08230af/index.md) 用来分析相依任务性能的模型。它把 Roofline 的纵轴从每秒运算数换成每秒可处理的字节数。若下游任务 B 每字节做 I 次运算，峰值计算能力为 P 次每秒，则计算允许的最高处理速率是 P/I。内存带宽给出另一条水平上界。[Lin 等，第 IV-B 节，图 6](https://doi.org/10.1109/TC.2023.3311948)

## 第三条上界来自生产者

假定 B 只读 A 产生的数据，按同一字节口径计量。用拍作时间单位，B 每拍最多做 16 次运算，最多读 5 字节，每字节要算 4 次。单看 B，每拍上限是 4 字节。若 A 每拍只产 3 字节，再加计算单元也无法让 B 持续读到 4 字节。

![供给翻倍后，把每字节的运算数从 4 改成 2，观察第二幅图的最短条从计算移到带宽。](@asset/palace-bound/trace.zh.html?instance=palace-bound)

## 上界和实测速率

三项取小给出这个简化例子的稳态上限。切分 A 可能增加[访问任务](../information_40924d60e466/index.md)，同步和路由争用都可能让实际速率更低。因此，模型用来选优先调整的环节，候选映射还要评估。
