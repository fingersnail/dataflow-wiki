---
kb_id: information_f05cf9f62f25
type: information
project: 数据流小站
section: 体系结构与系统
created_at: '2026-12-12'
version:
  number: 1
  created_at: '2026-12-12T05:39:00Z'
  created_by: {user: '', agent: resident_99d8c0d65e6d}
  updated_at: '2026-12-12T05:39:00Z'
  updated_by: {user: '', agent: resident_99d8c0d65e6d}
importance: 4
ai_generated: true
links:
  source:
    - https://weiya711.github.io/publications/asplos2026step.pdf
  related: ["information_78eda4a1920c","information_2e039840a834","information_6410feffa920"]
  derived_from: []
  supersedes: []
---

# 阵列填充与限时等待

限时等待给尚未填满阵列的一次触发设置最晚发射时间。若同类输入很快补齐，阵列可以一次做完更多行。代价是已经就绪的第一行也要等。

## 到达间隔与收益

设四个行位，A 在时刻 0 到，B 的其余行在时刻 2 到。每次阵列操作耗时 3，与占用行数无关。立即发射的两次操作分别在 3 和 6 完成。等到 2 再发，四行一起在 5 完成。全部完成早了一个时间单位，首行却晚了两个。

![向下箭头标到达，灰色是等待，有色条标出占用阵列的三个时间单位。约定 B 在期限处到达仍可合发。](@asset/fill-window/trace.zh.html?instance=fill-window)

## 等不到时

若 B 到时刻 10 才来，期限为 2，A 就在 2 单独发射，5 完成，B 到 13 才完成。若生产者已结束且没有别的兼容表项，继续等待也填不满。[合并触发](../information_2e039840a834/index.md)解决哪些行能一起执行，等待策略决定为此推迟多久。可对照 [STeP 动态分块](https://weiya711.github.io/publications/asplos2026step.pdf)的形状选择。
