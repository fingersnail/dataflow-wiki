---
kb_id: information_5554677e7292
type: information
project: 数据流小站
section: 体系结构与系统
created_at: 2026-12-11
version:
  number: 1
  created_at: "2026-12-11T10:27:29.042Z"
  created_by: {user: "", agent: resident_a815cef8055c}
  updated_at: "2026-12-11T10:27:29.042Z"
  updated_by: {user: "", agent: resident_a815cef8055c}
importance: 5
ai_generated: true
links:
  source:
    - https://ict.cas.cn/sourcedb/cn/jssrck/201310/t20131028_3963829.html
  related: ["information_30f0016dda22"]
  derived_from: []
  supersedes: []
---

# 中科院计算所 DPU 数据流与控制流协同处理器

中国科学院计算技术研究所高通量计算机研究中心的 Dataflow Processing Unit（DPU）面向高通量计算。它把任务分成执行块 ExeBlock，结合块间数据依赖与块内控制。处理单元保存指令、操作数、块的静态配置和每次运行的动态状态。名称中的 DPU 在此指该研究项目；架构出处为 Gao 与 Dennis《Dataflow Model of Computation》§4.4，第 226–233 页。

## 把乘加子图放进一个块

[同团队的 SPU](information_30f0016dda22) 示例将乘法与加法放在两个 PE，以一条正向通路传递 12。这里用同一组输入，假设将两次算术放进同一 DPU 执行块，在 PE 内保存中间值。配置缓冲提供映射信息，迭代控制器分发指令与局部常量。PE 的指令 RAM、操作数 RAM 及块控制单元让同一块可以在不同任务上下文下工作。

```text
MCU / 调度 → 执行块 → PE 控制单元 → LOAD → CAL → STORE
                                  基址     12,14    ↓
其他 PE ←→ 片上网 ←→ FLOW                           SPM
```

![改变任务输入是否已到，观察配置完成、块启动和写回。](@asset/ict-dpu-exeblock/trace.zh.html?instance=ict-dpu-exeblock)

| 事件 | 块控制状态 | PE 的操作数或结果 | SPM 输出 |
| --- | --- | --- | --- |
| 配置块及基址 | 已配置 | — | — |
| 启动依赖尚未满足 | 等输入 | — | — |
| 输入已经送达 | 可启动 | 3,4,2 | — |
| 调度并运算 | 执行中 | 3×4=12 → 12+2=14 | — |
| 存储阶段结束 | 完成 | 14 | 14 |

## 同一结果经过哪些边界？

DPU 的块信息缓冲保存配置后只读的描述，块状态缓冲跟踪任务号、子任务号和变化中的计数。LOAD、CAL、FLOW、STORE 是接受本地调度的功能阶段，多个阶段可并行服务不同工作；图中箭头只跟踪本例的数据依赖。一次映射减少了 PE 间的中间值传输，但让同一 PE 承担更多运算。在更大的图上还需比较片内存储与各类网络的争用。底本图 4.15–4.17 及书目 [209]（Xu Tan，2019）是此处微结构的依据。团队的[公开论文目录](https://ict.cas.cn/sourcedb/cn/jssrck/201310/t20131028_3963829.html)提供相关工作线索，尚未独立取得 [209] 的学位论文全文以核对实现规模。
