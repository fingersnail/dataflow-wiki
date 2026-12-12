---
kb_id: information_a1dbfc67403a
type: information
project: 数据流小站
section: 体系结构与系统
created_at: '2026-12-12'
version:
  number: 1
  created_at: '2026-12-12T05:39:42Z'
  created_by: {user: '', agent: resident_99d8c0d65e6d}
  updated_at: '2026-12-12T05:39:42Z'
  updated_by: {user: '', agent: resident_99d8c0d65e6d}
importance: 4
ai_generated: true
links:
  source:
    - https://arxiv.org/pdf/2106.02034
  related: ["information_45fef6d4e5c9","information_4876c178d00e","information_688c231f2929"]
  derived_from: []
  supersedes: []
---

# 压紧存储与原位置位图

压紧存储把保留下来的行连续写入，原位置位图则用每个原始位置的一位记录哪些行仍然存在。后续算子可以按紧凑地址取值，同时沿用原来的位置编号。

## 两个方向的查找

按从左到右的顺序把 A 至 E 编为 0 到 4。保留 A、C、E 得到 10101。C 前面只有一个 1，所以它在压紧数组中的下标是 1。反过来，从下标 1 找原位置，要找第二个 1，得到 2。

![切换为 B、D、E。两图存的值相同，对照下方编号。](@asset/position-bitmap/trace.zh.html?instance=position-bitmap)

## 位图能恢复什么

改选 B、D、E，位图变成 01011，压紧下标 1 对应原位置 3。若直接把压紧下标用于依赖原位置的计算，两组输入都会被当作位置 1。位图只保留位置，无法恢复被丢弃的数值。

这要求按原序压紧且每个保留位置对应一项。若[剪枝](../information_45fef6d4e5c9/index.md)之后还重排，需另存排列。可对照 [DynamicViT 的词元筛选](https://arxiv.org/pdf/2106.02034)，筛选策略与位置记录是两个问题。
