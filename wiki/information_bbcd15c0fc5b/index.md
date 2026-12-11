---
kb_id: information_bbcd15c0fc5b
type: information
project: 数据流小站
section: 体系结构与系统
created_at: 2026-12-11
version:
  number: 1
  created_at: "2026-12-11T10:16:20.239Z"
  created_by: {user: "", agent: resident_a815cef8055c}
  updated_at: "2026-12-11T10:16:20.239Z"
  updated_by: {user: "", agent: resident_a815cef8055c}
importance: 5
ai_generated: true
links:
  source:
    - https://www.chilton-computing.org.uk/acd/pdfs/dc_1984.pdf
    - https://doi.org/10.1145/2465.2468
  related: ["information_8ea078700523","information_685084a79cbf"]
  derived_from: []
  supersedes: []
---

# 曼彻斯特数据流机器

曼彻斯特大学的原型数据流机用流水环路运行程序图。某次乘法的一个输入先到时，它携带的目的节点与动态标记决定它等待哪个伙伴。等两个输入配成一对，流水环才取出该节点的指令，交运算部件执行。同样两组乘法，输入到达的交错程度会改变同时等待的令牌数。[Gurd、Kirkham 与 Watson，原型机论文](https://doi.org/10.1145/2465.2468)

## 跟着一圈令牌走

```text
令牌队列 → 匹配单元 ↔ 匹配存储
             成对令牌 → 节点存储 → 指令与操作数 → 运算单元
新令牌 ←────────────────────────────────────────┘
```

前驱指令的目的字段给出下一个节点、输入端口和匹配功能，所以匹配站在读节点存储之前已知道该等待伙伴还是让单输入通过。下表固定迭代等其他标记成分，只写活动 A、B 和端口。计数只包括匹配存储中的项。[Kirkham，§3.1](https://www.chilton-computing.org.uk/acd/pdfs/dc_1984.pdf#page=44)

![改变两组操作数的到达次序，数出匹配存储中的等待项。](@asset/manchester-token-ring/trace.zh.html?instance=manchester-token-ring)

| 事件 | 到达令牌 | 匹配存储 | 已配对送往节点存储 |
| --- | --- | --- | --- |
| 送第一组左值 | A.L=4 | A.L=4 | — |
| 送第二组右值 | B.R=3 | A.L=4 · B.R=3 | — |
| 直接补第一组 | A.R=5 | ∅ | A: (4,5) |
| 从两项中匹配 A | A.R=5 | B.R=3 | A: (4,5) |
| 补齐第二组并执行 | B.L=7 | ∅ | B: (7,3) |

## 两项等待占用意味着什么？

在交错路径中，查找 A.R 时必须取走 A.L，保留同一节点的 B.R。匹配成功释放等待项，后续执行仍要经过节点存储和可用运算单元。先完成 A 再开始 B 时峰值从两项降到一项，乘法次数不变。原型将标签散列以缩小比较范围，有限的匹配存储还需处理溢出。[原型机论文](https://doi.org/10.1145/2465.2468)

[Monsoon](information_8ea078700523) 将每次调用的等待位置设于激活帧内。[MIT 带标记令牌架构](information_685084a79cbf) 给出了另一个先匹配再取指的实例。
