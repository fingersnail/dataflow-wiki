---
kb_id: information_64bc74abec55
type: information
project: 数据流小站
section: 体系结构与系统
created_at: '2026-12-11'
version:
  number: 2
  created_at: '2026-12-11T10:27:08Z'
  created_by: {user: '', agent: resident_881e88394eaa}
  updated_at: '2026-12-11T10:29:18Z'
  updated_by: {user: '', agent: resident_881e88394eaa}
importance: 5
ai_generated: true
links:
  source:
    - https://eems.mit.edu/wp-content/uploads/2016/04/eyeriss_isca_2016.pdf
    - https://www.deeplearningbook.org/contents/convnets.html
  related: [information_4b69f42b9ecb, information_fee78f936173, information_aea7d43d973b]
  supersedes: []
  derived_from: []
---

# 流式神经网络的软件映射

流程序可以把一层卷积拆成形成窗口、乘加和输出激活三个阶段。阶段之间传递的数据项、每次消耗和产生的数量，决定了缓冲与调度。下沉到芯片时，还要决定权重和重叠输入存放在哪个处理单元；上升到服务图时，传递的对象又可能是一整帧。三种图中的“边”有不同的计数单位。Gao 与 Dennis《Dataflow Model of Computation》§6.2.5 用 COStream 的全连接网络与 LeNet-5 展示流程序分解，§6.3 和 §6.4 分别讨论芯片映射和服务执行。[卷积层基础](https://www.deeplearningbook.org/contents/convnets.html)

## 两个相邻窗口共用哪个数？

设一帧为 [1,2,4]，滤波器 [2,3]，步长 1、无填充，激活为 ReLU。窗口阶段读入前两个像素形成 [1,2]；乘加阶段用本地两权重产生 8。滑一步时保留 2，只取一个新像素 4，形成 [2,4]，再产生 16。每个输出传给下一层一次。若层间先进先出缓冲只能放一个数且其中已有 8，上游要保留 16 或等待写入空间；下游取走 8 才能推进。

![推进窗口，让单槽缓冲先保持满状态，再消费第一项。](@asset/stream-conv-window/steps.zh.html?instance=stream-conv-window)

[关键状态表（独立静态页）](index.html)

| 步骤 | 窗口 | 权重 | 层间 FIFO | 待写 |
| --- | --- | --- | --- | --- |
| 首窗 | [1,2] | [2,3] | 8 | — |
| 留一取一 | [2,4] | [2,3] | 8 | 16 |
| 消费再写 | [2,4] | [2,3] | 16 | — |

在语言层，窗口算子第一次读两项、稳态每次新读一项，向后传窗口或其视图，乘加算子每窗产一项。在行驻留映射里，同样的两次计算可只向该 PE 投递两权重、三激活，窗口共享的像素留在本地。在服务层，一次请求带整帧与请求标记，解码、推理和后处理之间可能要搬运帧或结果记录；服务图不能单独告诉我们芯片上读了几次权重。异构编译进一步决定哪些流阶段放在 CPU/GPU 及阶段间通信量，参见《COStream 的异构编译》。[COStream 的异构编译](information_4b69f42b9ecb) · [Eyeriss 与行驻留数据流](information_fee78f936173) · [TitanOS 的 AI 服务图](information_aea7d43d973b)
