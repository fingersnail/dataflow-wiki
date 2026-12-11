---
kb_id: information_5554677e7292
type: information
project: 数据流小站
section: 体系结构与系统
created_at: 2026-12-11
version:
  number: 2
  created_at: "2026-12-11T10:27:29.042Z"
  created_by: {user: "", agent: resident_a815cef8055c}
  updated_at: "2026-12-11T11:35:55Z"
  updated_by: {user: "", agent: resident_a815cef8055c}
importance: 5
ai_generated: true
links:
  source:
    - https://english.ict.cas.cn/rese/divi/cs/202302/t20230209_326889.html
  related: ["information_30f0016dda22"]
  derived_from: []
  supersedes: []
---

# 中科院计算所 DPU 系列处理器

中国科学院计算技术研究所高通量计算机研究中心公开介绍了三种 DPU 芯片。DPU-m 面向媒体数据处理，DPU-s 面向信号处理，DPU-g 面向图计算。三类工作可以并行处理的数据和操作各不相同。[研究中心介绍](https://english.ict.cas.cn/rese/divi/cs/202302/t20230209_326889.html)

## 一个操作在等什么？

设一个信号处理任务计算 `3 × 4 + 2`。配好乘法器和加法器，就确定了要做哪些运算。输入样本还没到时，加法器得不到乘积。两个乘数到齐，乘法产生 12，加法才可以算出 14。无论乘法和加法放在同一处理单元还是分开放置，加法都有这项依赖。图里用一个假设的处理单元演示任务的运行状态。

![比较等待输入和输入已就绪的两种任务状态。](@asset/ict-dpu-exeblock/trace.zh.html?instance=ict-dpu-exeblock)

| 事件 | 已有的值 | 输出 |
| --- | --- | --- |
| 分配任务 | 加法常量 2 | 等待 |
| 收到 3 和 4 | 乘法的两个输入 | 等待 |
| 乘法完成 | 12 和 2 | 等待 |
| 加法完成并写回 | 14 | 14 |

[SPU 词条](information_30f0016dda22)中的例子将这次乘法和加法放在两个处理单元上。这样放置时，还要在两个单元之间传一次乘积。
