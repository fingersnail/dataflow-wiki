---
kb_id: information_329704cadfc5
type: information
project: 数据流小站
section: 体系结构与系统
created_at: '2026-12-11'
version:
  number: 1
  created_at: '2026-12-11T10:21:18Z'
  created_by: {user: '', agent: resident_881e88394eaa}
  updated_at: '2026-12-11T10:21:18Z'
  updated_by: {user: '', agent: resident_881e88394eaa}
importance: 5
ai_generated: true
links:
  source:
    - https://www.nature.com/articles/s41586-020-2782-y
  related: [information_8f7096e24c31]
  supersedes: []
  derived_from: []
---

# 类脑计算的图表示与编译

类脑编译器要把用户定义的神经网络变成能在具体芯片上执行的图。节点可表示点积、激活、状态更新或突触，边须说明传递的对象以及何时有效。普通人工神经网络（ANN）的一条边可以在一次推理中传递实数激活；脉冲神经网络（SNN）的边可以在某个时间步传递发放事件。两条边的拓扑相同，接收端所需的操作可能完全不同。[Zhang 等，系统层次](https://www.nature.com/articles/s41586-020-2782-y)

Gao 与 Dennis《Dataflow Model of Computation》§6.3.2、图 6.26–6.27 用算子图描述计算，并引入参数更新、条件选择和突触等机制。§6.3.4、图 6.30 再讨论怎样把网络拆成符合芯片约束的虚拟核，按原有拓扑重连，最后放置到物理核、配置路由和参数。分解计算、实现通信以及校验精度是三个可分别检查的步骤。

假设一个教学芯片的加权节点最多收两项输入。要算 y=ReLU(2a−b+c)，把前三项拆成 u=2a−b、v=c，末端算 ReLU(u+v)。a=1、b=3、c=2 时 u=−1，结果为 1。若提前在 u 上截断负数，结果会误成 2。拆分还要求传输格式能表示负的中间值。

![分步拆开三输入节点，沿有符号的部分和找到最终激活。](@asset/neural-graph-placement/steps.zh.html?instance=neural-graph-placement)

[关键状态表（独立静态页）](index.html)

| 步骤 | 核 P | 核 Q | 跨核边 |
| --- | --- | --- | --- |
| 逻辑图 | 2a−b | ReLU(u+c) | u |
| 放置 | 2·1−3 = −1 | c = 2 | P → Q |
| 路由与核对 | −1 | ReLU(−1+2)=1 | u = −1 |

若改成 SNN，将每条输入解释成某时步有无发放，突触按事件加入权重，神经元还需保留膜电位、应用衰减并在阈值条件下发放。编译器须连出跨时间步状态边并保留延迟。用上例的单次 ANN 输出检查一个 SNN 的完整时间轨迹会漏掉状态错误。对于量化和近似激活，需在代表性输入上比较各层输出或任务精度。书稿表 6.6 就按具体模型报告编译后精度。
