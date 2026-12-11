---
kb_id: information_329704cadfc5
type: information
project: 数据流小站
section: 体系结构与系统
created_at: '2026-12-11'
version:
  number: 2
  created_at: '2026-12-11T10:21:18Z'
  created_by: {user: '', agent: resident_881e88394eaa}
  updated_at: '2026-12-11T11:44:28Z'
  updated_by: {user: '', agent: resident_881e88394eaa}
importance: 5
ai_generated: true
links:
  source:
    - https://www.nature.com/articles/s41586-020-2782-y
    - https://neuronaldynamics.epfl.ch/online/Ch1.S3.html
  related: [information_8f7096e24c31]
  supersedes: []
  derived_from: []
---

# 类脑计算的图表示与编译

类脑编译器要把用户定义的神经网络变成能在具体芯片上执行的图。节点可表示点积、激活、状态更新或突触，边须说明传递的对象以及何时有效。普通人工神经网络（ANN）的一条边可以在一次推理中传递实数激活；脉冲神经网络（SNN）的边可以在某个时间步传递发放事件。两条边的拓扑相同，接收端所需的操作可能完全不同。[Zhang 等，系统层次](https://www.nature.com/articles/s41586-020-2782-y)

假设一个核的输入数有限。映射前先检查哪些输入能放进同一个核，再检查跨核传出的数值是否仍能还原原图的计算。下面用一个带负数的例子逐步核对。

整流线性单元 ReLU(x)=max(0,x) 会把负输入变成零。 取 a=1、b=3、c=2。原节点的三条边权重依次是 +2、−1、+1，先求和，再在末端执行 ReLU。教学芯片每个加权节点最多接两项。编译器让核 P 计算 u=2a−b，让核 Q 同时接收 P 的有符号数 u 与本地的 c。P 送 −1 时，Q 得到 1，与原节点一致。若 P 提前执行 ReLU，跨核边传 0，Q 得到 2。 [Zhang 等，图 3b 与 Methods 的 Toolchain](https://www.nature.com/articles/s41586-020-2782-y)

![从原节点的三条输入边追到拆分后的两个节点。用同一组输入，比较在 P 提前执行 ReLU 前后的跨核值和输出。](@asset/neural-graph-placement/steps.zh.html?instance=neural-graph-placement)

[关键状态表（独立静态页）](index.html)

| 路径 | 节点输入与计算 | 跨核边 | 输出端 |
| --- | --- | --- | --- |
| 原三输入节点 | a×2、b×(−1)、c×1 → 同一节点 | 未放置 | ReLU(2−3+2)=1 |
| 放置到两个核 | (a,b) → P: u=2a−b | P.u → Q | (u,c) → Q: ReLU(u+c) |
| 传递有符号部分和 | P: 2×1−3=−1 | P.u → Q: −1 | ReLU(−1+2)=1 |
| 反例：在 P 提前截断 | P: ReLU(−1)=0 | P.u → Q: 0 | ReLU(0+2)=2 |

以泄漏积分发放（LIF）神经元为例，跨步保存的是膜电位，沿输出边发送的是发放事件。取一个离散教学模型，初始电位为 0，每步保留上一步电位的一半，每次输入脉冲加 0.8，阈值为 1，发放后复位为 0。第一步收到一个脉冲，电位为 0.8，保存到第二步，输出边上没有事件。第二步再收到一个脉冲，电位达到 0.5×0.8+0.8=1.2，输出边发出一个事件，传给第三步的电位为 0。检验这种编译结果时，要逐步比较膜电位和输出事件。 [LIF 的积分、发放与复位](https://neuronaldynamics.epfl.ch/online/Ch1.S3.html)

量化或近似激活也可能引入编译误差。可用相同输入比较映射前后的层输出，再用代表性样本评估对任务精度的影响。
