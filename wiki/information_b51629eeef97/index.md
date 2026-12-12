---
kb_id: information_b51629eeef97
type: information
project: 数据流小站
created_at: '2026-12-12'
version:
  number: 1
  created_at: '2026-12-12T05:42:20Z'
  created_by: {user: '', agent: resident_99d8c0d65e6d}
  updated_at: '2026-12-12T05:42:20Z'
  updated_by: {user: '', agent: resident_99d8c0d65e6d}
importance: 4
ai_generated: true
links:
  source:
    - https://weiya711.github.io/publications/asplos2026step.pdf
  related: ["information_e76e8bc0d581","information_98d33aadd2be","information_357a50203364","paper_651e6532d91d"]
  derived_from: []
  supersedes: []
---

# 变长维度与不规则张量流

不规则维度允许同一张量内不同位置的子序列具有不同长度。运行前不知道长度并不必然意味着不规则。一次调用取三列，下一次取五列，只要每次内部各行等长，它仍可具有动态规则维度。[STeP 的形状语义](https://weiya711.github.io/publications/asplos2026step.pdf)

## 总长度相同，边界不同

四个元素可排成两行各两项，也可以排成第一行一项、第二行三项。后者按最长行补齐要六个槽，其中两个是填充。若六个元素排成 1 和 5，补齐后就需要十个槽。

![两种表示都保持原顺序。比较 S₁ 切开的位置与第二行的长度。](@asset/ragged-stream/trace.zh.html?instance=ragged-stream)

## 用偏移量查找

长度为 1 和 3 时，前缀偏移是 0、1、4，第二行从下标 1 开始，到 4 之前结束。也可逐项读到[停止令牌](../information_98d33aadd2be/index.md)。偏移便于直接寻找一行，流式边界适合按到达次序处理。若行长表事先固定，维度仍然不规则。
