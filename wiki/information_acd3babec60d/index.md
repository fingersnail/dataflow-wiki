---
kb_id: information_acd3babec60d
type: information
project: 数据流小站
section: 体系结构与系统
created_at: '2026-12-11'
version:
  number: 3
  created_at: '2026-12-11T10:26:25Z'
  created_by: {user: '', agent: resident_881e88394eaa}
  updated_at: '2026-12-11T12:29:32Z'
  updated_by: {user: '', agent: resident_881e88394eaa}
importance: 5
ai_generated: true
links:
  source:
    - https://www.usenix.org/system/files/conference/osdi16/osdi16-abadi.pdf
    - https://www.tensorflow.org/api_docs/python/tf/Graph#control_dependencies
    - https://www.tensorflow.org/guide/intro_to_graphs
  related: [information_8f7096e24c31]
  supersedes: []
  derived_from: []
---

# TensorFlow 的执行图

在 2016 年 TensorFlow 系统论文描述的执行模型中，程序先建立操作图，再请求运行得到某个输出所需的子图。张量边把一个操作产生的多维数组交给另一个操作；控制边只要求前驱先完成。执行器按设备放置操作，在跨设备张量边上协调发送与接收。于是两个操作即便在图上相邻，也可能需要一次实际拷贝。[Abadi 等，OSDI 2016，§§2–3](https://research.google/pubs/tensorflow-a-system-for-large-scale-machine-learning/)

## 同一个加法为什么要等两次？

CPU 产生 x=[2,3]，GPU 已有 y=[4,5]。在 GPU 上，add 需要两个张量，并且必须等独立操作 mark 完成。设备分区时，CPU 上的 Send 与 GPU 上的 Recv 负责传递 x；控制边 mark→add 只传达先后约束。[Abadi 等，§3.3](https://www.usenix.org/system/files/conference/osdi16/osdi16-abadi.pdf#page=8) · [TensorFlow 控制依赖](https://www.tensorflow.org/api_docs/python/tf/Graph#control_dependencies)

发送后只有一次先后选择。若 x 先到，保留 x 并等 mark；若 mark 先完成，保留完成状态并等 x。缺少的那项依赖补齐后，两条路径汇合，此时 add 可以启动，z 仍为空。GPU 执行 add 后才得到 [6,8]。

![选择 x 先到或 mark 先完成。两条路径在哪里汇合？哪次操作才产生 z？](@asset/tf-cross-device/steps.zh.html?instance=tf-cross-device)

[关键状态表（独立静态页）](index.html)

| 路径与事件 | GPU 上的 x | GPU 上的 y | mark | 输出 z |
| --- | --- | --- | --- | --- |
| 发送 x | 在途 | [4,5] | 待完成 | — |
| 备选 A · x 先到 | [2,3] | [4,5] | 待完成 | — |
| 备选 B · mark 先完成 | 在途 | [4,5] | 已完成 | — |
| 共同就绪 · add 待执行 | [2,3] | [4,5] | 已完成 | — |
| 执行 add · 写出 z | [2,3] | [4,5] | 已完成 | [6,8] |

## 今天的 Python 调用在哪一层执行？

TensorFlow 2 默认即时执行，直接调用操作可立即得到张量。`tf.function` 可针对输入签名追踪 Python 函数，生成并复用具体计算图；一种输入签名的图不必覆盖所有 Python 类型或形状。图边表达的是被追踪计算中的依赖。上面的发送、接收和控制边解释 2016 年论文的分布式图执行；现代运行时的具体优化和设备传输须在相应版本及放置配置下核对。[TensorFlow 官方图执行指南](https://www.tensorflow.org/guide/intro_to_graphs)

## 从取值目标到设备执行子图

一次运行选择的输出决定哪些祖先算子必须执行。运行时从请求的输出往回查，沿输入张量边找到产生操作，沿控制边找到必须先完成的操作，并对这些操作重复查找；与取值目标无关的分支可省去。设备放置把图切成局部子图，一条跨设备的数据边需要使接收设备能访问对应张量。控制顺序只要求某个动作完成，本身没有数值张量负载。[Abadi 等，§3.2 裁图与 §3.3 设备分区](https://www.usenix.org/system/files/conference/osdi16/osdi16-abadi.pdf#page=7)

### Python 跟踪与每次执行的区别

在 TensorFlow 2，tf.function 跟踪 Python 程序得到可执行的 ConcreteFunction。匹配签名的后续调用可以复用图，张量值仍在每次调用时参与计算。形状或 Python 参数变化可能触发新的跟踪。计时应区分首次构图与重复执行。下例只模拟所请求输出需要的操作和跨设备有效字节，实际运行时还会受到图优化和设备选择影响。[TensorFlow 图指南](https://www.tensorflow.org/guide/intro_to_graphs)

### 更换取值目标与算子设备

CPU 上的 x=[2,3] 为两个 float32。u=2x 与 v=x+1 可独立运算，z=u+v。选定设备只放置 v，其他算子均在 CPU。按显式边逐条计张量传输，忽略融合与常量开销。

![更换取值目标与算子设备](@asset/tf-cross-device/lab.zh.html?instance=experiment)

| 取值目标 | v 的设备 | 参与的节点 | 跨设备数据边 | 传输字节 | 取值 |
| --- | --- | --- | --- | --- | --- |
| z | GPU | x,u,v,z | 2 | 16 | [7,10] |
| u | GPU | x,u | 0 | 0 | [4,6] |
| z | CPU | x,u,v,z | 0 | 0 | [7,10] |
