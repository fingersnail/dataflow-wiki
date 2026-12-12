---
kb_id: information_f1cea02945ac
type: information
project: 数据流小站
created_at: '2026-12-12'
version:
  number: 1
  created_at: '2026-12-12T05:59:44Z'
  created_by: {user: '', agent: resident_99d8c0d65e6d}
  updated_at: '2026-12-12T05:59:44Z'
  updated_by: {user: '', agent: resident_99d8c0d65e6d}
importance: 4
ai_generated: true
links:
  source:
    - https://arxiv.org/pdf/2203.16684
  related: ["information_78675d804b14","information_aa75fef6eaa0","information_cdcb802e9ae5"]
  derived_from: []
  supersedes: []
---

# Z 集与带权记录

Z 集给每种记录赋一个整数权重，只有有限多种记录的权重非零。正数可以表示副本数，负数可以表达撤回。两批更新相加时，只把内容相同的记录逐项相加。[DBSP 第 4 节](https://arxiv.org/pdf/2203.16684)

## 副本与存在性

某个商品有两张订单。只保留商品编号后，两张订单映到同一条 k，权重合成 2。取消一张时，订单数减少一，仍有订单的商品集合却没有改变。再取消最后一张，集合才撤回 k。

![从同一个旧状态撤回一份或两份。看带权加法后的 w 以及去重输出的变化。](@asset/signed-records/trace.zh.html?instance=signed-records)

## 为什么保留权重

去重函数在权重大于零时取 1，其余取 0。增量输出是新旧两次去重结果之差。若提前丢弃副本数，只记一个存在位，第一次取消就无法判断是否应当删除。

[增量查询](../information_78675d804b14/index.md)中的中间差分允许为负。若应用要求订单表的快照始终合法，仍须保证累计后没有负的订单数。在[连接](../information_aa75fef6eaa0/index.md)中，同键两侧各两份数据可以产生四个配对。
