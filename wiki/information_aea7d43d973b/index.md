---
kb_id: information_aea7d43d973b
type: information
project: 数据流小站
section: 体系结构与系统
created_at: '2026-12-11'
version:
  number: 1
  created_at: '2026-12-11T10:24:55Z'
  created_by: {user: '', agent: resident_881e88394eaa}
  updated_at: '2026-12-11T10:24:55Z'
  updated_by: {user: '', agent: resident_881e88394eaa}
importance: 5
ai_generated: true
links:
  source:
    - https://docs.nvidia.com/deeplearning/triton-inference-server/user-guide/docs/user_guide/ensemble_models.html
  related: [information_8f7096e24c31]
  supersedes: []
  derived_from: []
---

# 组合推理中的数据依赖

一个推理服务可以把多个模型组合成一个入口。Triton 在组合模型配置里用张量名连接上游输出和下游输入。对一条请求，某个步骤所需的输入全部到齐后，组合调度器就可以把这一步交给相应的模型，由模型自己的调度器安排执行。 [Triton Inference Server 的组合模型文档](https://docs.nvidia.com/deeplearning/triton-inference-server/user-guide/docs/user_guide/ensemble_models.html)

## 什么时候可以返回响应？

设一个声音摘要服务收到三个采样值 [1, 3, 2]。一个组件计算均值 (1+3+2)/3 = 2，另一个组件计算最大值 3。响应组件接收两项结果，按 [均值, 峰值] 的顺序写成向量。两条支路读取同一份采样值，各自取得输入后就具备了执行条件。

![选择先完成的支路，观察汇合节点何时具备输入。](@asset/ensemble-rendezvous/steps.zh.html?instance=ensemble-rendezvous)

[完整状态表](index.html)

| 阶段 | 请求 | 均值 | 峰值 | 响应 |
| --- | --- | --- | --- | --- |
| 输入 | [1, 3, 2] | — | — | — |
| 两条支路就绪 | [1, 3, 2] | … | … | — |
| 均值先到 | [1, 3, 2] | 2 | … | — |
| 峰值先到 | [1, 3, 2] | … | 3 | — |
| 汇合 | [1, 3, 2] | 2 | 3 | [2, 3] |

## 同时处理两条请求

第二条请求带来 [5, 5, 5]，均值和峰值都是 5。假设第二条请求的均值先到，而第一条请求的峰值恰好已经算好，这两项结果属于不同的请求。两条请求的响应分别是 [2, 3] 和 [5, 5]。观察中间张量时，要同时记录它属于哪次调用。
