---
kb_id: information_a474289bc0b5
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
    - https://arxiv.org/pdf/1904.08405
  related: ["information_97dae16657c0","information_f74d676edad5","information_d85140e8b9c7"]
  derived_from: []
  supersedes: []
---

# 动态视觉传感器（DVS）

动态视觉传感器（DVS）让每个像素独立报告亮度的变化。一个事件通常记为 (x, y, t, p)，前两项定位像素，t 是发生时刻，极性 p 区分变亮与变暗。静止场景里一块持续明亮的墙面也可能很久没有事件。[Gallego 等，Event-based Vision，第 2 节](https://arxiv.org/pdf/1904.08405)

## 参考值何时更新

在理想模型中，像素比较当前对数亮度与上次发事件时的参考值。对数的差对应光强的比值。把正负阈值的幅度都设为 2 个示意单位，参考值初始为 0。亮度到 1 时不发事件，参考仍为 0。到 2 时累计变化达到阈值，发正事件，参考才改为 2。

![末值改为 2，比较最后一次输出。∅ 表示没有事件，虚线把更新后的参考送到下一次比较。](@asset/dvs-log/trace.zh.html?instance=dvs-log)

## 稀疏输入也有高峰

边缘快速扫过许多像素时，多个请求会挤到同一条[地址事件链路](../information_f74d676edad5/index.md)。下游可以直接处理事件，也可以组装成[体素网格](../information_97dae16657c0/index.md)。在 [NeuroGPR](../information_d85140e8b9c7/index.md) 中，事件路径和普通图像帧路径分别提取线索。
