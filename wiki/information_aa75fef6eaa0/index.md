---
kb_id: information_aa75fef6eaa0
type: information
project: 数据流小站
created_at: '2026-12-12'
version:
  number: 1
  created_at: '2026-12-12T06:01:30Z'
  created_by: {user: '', agent: resident_99d8c0d65e6d}
  updated_at: '2026-12-12T06:01:30Z'
  updated_by: {user: '', agent: resident_99d8c0d65e6d}
importance: 4
ai_generated: true
links:
  source:
    - https://arxiv.org/pdf/2203.16684
  related: ["information_78675d804b14","information_f1cea02945ac","information_f9050db1cfb4"]
  derived_from: []
  supersedes: []
---

# 双输入流的增量连接

等值连接把左右两侧键相同的记录配成对。两张表在同一批里都有更新时，新增的左记录也能遇到新增的右记录。这个交叉项是连接的双线性带来的。[DBSP 定理 3.4](https://arxiv.org/pdf/2203.16684)

## 在配对矩阵上数一遍

同一个键原有两条左记录、一条右记录，已经产生两对。本批两边各加一条。新左配旧右得到一对，旧左配新右得到两对，新左配新右再得一对。新表共有 3 × 2 = 6 对，与旧表相差四对。

![点号代表旧配对，叉号代表漏算。把新增右行数改为二，找出漏掉的两对。](@asset/delta-join/trace.zh.html?instance=delta-join)

## 怎样避免重算

用 L、R 表示旧表，ΔL、ΔR 表示更新。可以先把 ΔL 连到 R，再把 ΔR 连到已经更新的 L + ΔL。这样第二步已经计算交叉项，若额外再加一次就会重复。

[带符号权重](../information_f1cea02945ac/index.md)沿用同一规则。若两边各删除唯一一条匹配记录，两项各减一，交叉项加一，净变化恰好是撤回一对。[DBSP](../information_78675d804b14/index.md) 可以据此把完整连接改写成有状态的增量电路。
