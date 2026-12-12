---
kb_id: information_7b6504c0f6ed
type: information
project: 数据流小站
section: 体系结构与系统
created_at: '2026-12-12'
version:
  number: 1
  created_at: '2026-12-12T05:36:26Z'
  created_by: {user: '', agent: resident_99d8c0d65e6d}
  updated_at: '2026-12-12T05:36:26Z'
  updated_by: {user: '', agent: resident_99d8c0d65e6d}
importance: 4
ai_generated: true
links:
  source:
    - https://web.cs.ucla.edu/~tamir/papers/isca88.pdf
    - https://ysshao.github.io/assets/papers/Buffet_ASPLOS19_Final.pdf
  related: ["information_4876c178d00e","information_688c231f2929","information_02aa54680063"]
  derived_from: []
  supersedes: []
---

# 弹性 FIFO 池

弹性 FIFO 池把一块片上存储划成可重复分配的页。多条先进先出队列各有自己的头尾，空闲页由它们共享。一条队列增长时能借用另一条尚未使用的空间。

## 页链与数据次序

设每页能装两个块。X 已装满 P0，Y 占用 P1。若 P2 空闲，给 X 追加 7 就把 P2 接到 P0 后，即使物理上 P1 夹在中间。读引擎沿链访问，不能把下一物理页直接当作下一逻辑页。

![让 Y 先占用 P2，观察 X 新写的一块。假定 DRAM 已留出可用范围。](@asset/elastic-pool/trace.zh.html?instance=elastic-pool)

## 页何时归还

若没有空闲页，一种策略是把后续块写到 DRAM，读者仍按原顺序读。P0 的首块即使已经被所有读者用完，第二块尚有读者需要就不能归还整页。[张量目录](../information_4876c178d00e/index.md)的最慢读者因此可能限制另一条队列的片上增长。

共享分配可对照 [DAMQ 的多队列缓冲](https://web.cs.ucla.edu/~tamir/papers/isca88.pdf)，数据最后一次使用后的释放可对照 [Buffets](https://ysshao.github.io/assets/papers/Buffet_ASPLOS19_Final.pdf)。页越大，链越短，但半空尾页占住的空间也可能越多。
