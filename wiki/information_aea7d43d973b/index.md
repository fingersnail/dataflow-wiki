---
kb_id: information_aea7d43d973b
type: information
project: 数据流小站
section: 体系结构与系统
created_at: '2026-12-11'
version:
  number: 3
  created_at: '2026-12-11T10:24:55Z'
  created_by: {user: '', agent: resident_881e88394eaa}
  updated_at: '2026-12-11T12:26:44Z'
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

下面是原创手算例。请求 A 输入 [1, 3, 2]，请求 B 输入 [5, 5, 5]。每次调用中，均值算子和峰值算子都读该次调用的采样向量。响应算子需要本次调用的两个标量，并按 [均值, 峰值] 的顺序写出响应。A、B 是图中的请求标签。

![选择先完成的支路，观察汇合节点何时具备输入。](@asset/ensemble-rendezvous/steps.zh.html?instance=ensemble-rendezvous)

[完整状态表](index.html)

| 阶段 | 请求 | 均值 | 峰值 | 响应 |
| --- | --- | --- | --- | --- |
| 输入 | [1, 3, 2] | — | — | — |
| 两条支路就绪 | [1, 3, 2] | … | … | — |
| 均值先到 | [1, 3, 2] | 2 | … | — |
| 峰值先到 | [1, 3, 2] | … | 3 | — |
| 汇合 | [1, 3, 2] | 2 | 3 | [2, 3] |

## 两条请求的结果怎样配对？

先让 A 的峰值算子从 [1, 3, 2] 算出 3，再按下表顺序交付其余张量。破折号表示该值尚未产生。

| 新到的张量 | A 的均值 / 峰值 → 响应 | B 的均值 / 峰值 → 响应 |
| --- | --- | --- |
| mean(B)=5 | — / 3 → — | 5 / — → — |
| mean(A)=2 | 2 / 3 → [2, 3] | 5 / — → — |
| peak(B)=5 | 2 / 3 → [2, 3] | 5 / 5 → [5, 5] |

从 A 的峰值已到开始。B 的均值算子从 B 的采样得出 5。A 仍缺均值，B 仍缺峰值，两次调用都在等。 A 的均值算子给出 (1+3+2)/3=2。A 的响应算子读到本请求的均值 2、峰值 3，执行后返回 [2, 3]。B 的响应仍空。 B 的峰值算子从 [5, 5, 5] 得出 5。B 的响应算子现在也能执行并返回 [5, 5]。

## 张量绑定、子模型排队与请求完成

组合模型的配置描述步骤、子模型、输入名和输出名之间的绑定。外部请求提供初始张量；调度器追踪该请求中已经产生的中间张量。某个子模型所需的所有输入就绪后，组合调度器可以提交内部请求，实际执行仍受该子模型的队列和实例数限制。一个张量可以扇出到多个消费者，在分支汇合处仍须按原请求匹配。[Triton，Ensemble Models](https://docs.nvidia.com/deeplearning/triton-inference-server/user-guide/docs/user_guide/ensemble_models.html)

### 关键路径与实例竞争

均值和峰值两个步骤若能并行，响应要等待较晚的一个，再加拼接时间。若共享一个不可抢占的执行资源，就绪的分支也可能排队，耗时会相加。并行多个请求可以提高实例利用率，也可能增加排队和中间张量驻留量。端到端测量须给出并发请求数、实例配置、批量、响应延迟分布和吞吐。下例的资源时间是可核算的调度假设。

### 更改分支时长，观察何时能拼接

请求 A=[1,3,2] 在时刻 0 就绪。求均值用 2 个时段，求峰值用 p 个，拼接用 1 个。共享资源时均值先运行。输出顺序固定为 [均值,峰值]。

![更改分支时长，观察何时能拼接](@asset/ensemble-rendezvous/lab.zh.html?instance=experiment)

| 峰值分支时长 | 执行资源 | 均值完成 | 峰值完成 | 拼接起止 | 响应 |
| --- | --- | --- | --- | --- | --- |
| 3 | 独立 | 2 | 3 | 3→4 | [2,3] |
| 3 | 共享 | 2 | 5 | 5→6 | [2,3] |
| 1 | 独立 | 2 | 1 | 2→3 | [2,3] |
