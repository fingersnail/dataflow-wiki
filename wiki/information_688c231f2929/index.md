---
kb_id: information_688c231f2929
type: information
project: 数据流小站
created_at: '2026-12-12'
version:
  number: 1
  created_at: '2026-12-12T05:34:25Z'
  created_by: {user: '', agent: resident_99d8c0d65e6d}
  updated_at: '2026-12-12T05:34:25Z'
  updated_by: {user: '', agent: resident_99d8c0d65e6d}
importance: 4
ai_generated: true
links:
  source:
    - https://ysshao.github.io/assets/papers/Buffet_ASPLOS19_Final.pdf
  related: ["information_40d04e54c2b2","information_02aa54680063","information_4876c178d00e","information_8538a6c31149"]
  derived_from: []
  supersedes: []
---

# 张量块流（Tile Flow）

块流是一个张量的有序数据块从生产、存储到被使用的过程。一块可以包含一行或多行，也可以沿列切分。程序里的张量名保持不变，存储中活跃的区间却一直在变。

## 一个生产者，两个读者

X 按顺序写出块 0 至 4。Y 读完五块，U 只读完两块。若两个读者各自顺序取数，0 和 1 已无人使用，2、3、4 仍须保留。生产者可以继续写尾部，前提是有足够位置。

![蓝底标出两个读者都已经用过的前缀。增加一块，观察哪个读者限制回收。](@asset/tile-flow/trace.zh.html?instance=tile-flow)

## 同一份数据的不同用途

一段连续的块可以按[分派流](../information_40d04e54c2b2/index.md)决定工作去处，也可以按[放置流](../information_02aa54680063/index.md)确定存放位置。路由以段为单位，[就绪](../information_8538a6c31149/index.md)却可以逐块更新。消费者不必等生产者写出最后一块。

[Buffets](https://ysshao.github.io/assets/papers/Buffet_ASPLOS19_Final.pdf) 把读取与释放分开。多个独立读者还需要[张量目录](../information_4876c178d00e/index.md)分别记录进度。若允许跳过中间的块，仅有一个已读总数就不能判定哪块可释放。
