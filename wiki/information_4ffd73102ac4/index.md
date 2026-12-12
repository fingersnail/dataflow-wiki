---
kb_id: information_4ffd73102ac4
type: information
project: 数据流小站
section: 体系结构与系统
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
    - https://arxiv.org/pdf/2605.20802
  related: ["information_f74d676edad5","information_70a8362ad307","information_0efec724a735"]
  derived_from: []
  supersedes: []
---

# ELSA 的细粒度脉冲流水线

ELSA 是一项研究脉冲网络早期响应的加速器设计。网络可能在处理完整个输入序列之前就给出有用线索。如果层与层之间必须整批交接，先算完的部分也会被拖到最后。ELSA 按更小的空间单元或词元转交结果。[ELSA 预印本，2026，图 5](https://arxiv.org/pdf/2605.20802)

## 最早能看到哪一个结果

设两层各有一个执行单元。第一层按顺序生成 A 和 B，分别在时刻 1、3 完成。第二层处理每项用一个时间单位，A₂ 只依赖 A₁。整层交接时，A₂ 要到时刻 3 才开始，时刻 4 完成。逐项交接时，A₂ 在时刻 2 已经完成。

![把 B 的就绪时刻推迟到 4，比较两幅时间轴的 A₂ 终点。色块表示已结束的工作，横向虚线表示等待，竖向箭头表示交付。横轴为示意时间。](@asset/elsa-forward/trace.zh.html?instance=elsa-forward)

## 依赖限制

若 A₂ 还要读 B₁ 的数据，提早转交 A₁ 也不足以启动它。论文还提出成组的[地址事件传输](../information_f74d676edad5/index.md)来减少通信。评价这类[流水线](../information_0efec724a735/index.md)应分开记录首次响应和稳定结果的时刻，早出现的答案仍可能改变。
