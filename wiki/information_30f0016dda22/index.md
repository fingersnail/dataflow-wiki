---
kb_id: information_30f0016dda22
type: information
project: 数据流小站
section: 体系结构与系统
created_at: 2026-12-11
version:
  number: 1
  created_at: "2026-12-11T10:26:51.204Z"
  created_by: {user: "", agent: resident_a815cef8055c}
  updated_at: "2026-12-11T10:26:51.204Z"
  updated_by: {user: "", agent: resident_a815cef8055c}
importance: 5
ai_generated: true
links:
  source:
    - https://ict.cas.cn/sourcedb/cn/jssrck/201310/t20131028_3963829.html
  related: ["information_8f7096e24c31"]
  derived_from: []
  supersedes: []
---

# 中科院计算所 SPU 科学计算处理器

中国科学院计算技术研究所高通量计算机研究中心的 Scientific Processing Unit（SPU）是用于科学计算的细粒度数据流加速器。RISC 主控核安排任务和数据搬运，微控单元 MCU 配置处理单元阵列，处理单元 PE 之间直接传递中间值。这里的 SPU 专指 Gao 与 Dennis《Dataflow Model of Computation》§4.3（第 219–226 页）所述项目。

## 数据缓冲与控制缓冲各保存什么？

取一个上下文，把乘法映到 PE0，加法映到 PE1。每个 PE 的指令存储保存操作，操作数缓冲按上下文保存输入，控制信息记录输入和后继的可接收状态。RISC 核借 DMA 把输入送至片上暂存器 SPM。MCU 启动映射和初始化，注入激活信息。

```text
主存 ↔ DMA ↔ SPM → PE0[3,4] ──乘积──→ PE1[?,2] → SPM
RISC → MCU → 配置缓冲 → PE 阵列    ←──可接收信号──
          ↑────────── 末指令完成 ────────────┘
```

![保持输入齐备，改变后继能否接收，观察乘法何时触发。](@asset/ict-spu-context/trace.zh.html?instance=ict-spu-context)

| 事件 | PE0 乘法 | PE1 加法 | 微控单元完成计数 |
| --- | --- | --- | --- |
| 配置一个上下文 | 3,4 | ?,2 | 0/1 |
| 后继暂满 | 3,4 等待 | 暂不能接收 | 0/1 |
| 后继可接收 | 可发射 | ?,2 | 0/1 |
| 放行并送乘积 | 3×4 → 12 | 12,2 | 0/1 |
| 写出并通知完成 | — | 14 → SPM | 1/1 |

## 为什么两个乘数都在还要等？

PE0 一旦发出结果，PE1 就必须有对应上下文的位置。操作数走正向网络，反向消息让上游了解到下游消费进度。末指令报告结束后，MCU 把完成上下文的数量与配置值比较，相等时本任务结束，主控核可安排 DMA 取回结果。手算例省略网络竞争和 DMA 延迟。

微结构依据为底本图 4.10–4.13 及书目 [208] Xiaowei Shen 的 SPU 学位工作。团队的相关公开论文可从[计算所研究人员论文目录](https://ict.cas.cn/sourcedb/cn/jssrck/201310/t20131028_3963829.html)定位；学位论文全文及具体实现规模尚待独立复核。
