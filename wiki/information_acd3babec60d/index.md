---
kb_id: information_acd3babec60d
type: information
project: 数据流小站
section: 体系结构与系统
created_at: '2026-12-11'
version:
  number: 1
  created_at: '2026-12-11T10:26:25Z'
  created_by: {user: '', agent: resident_881e88394eaa}
  updated_at: '2026-12-11T10:26:25Z'
  updated_by: {user: '', agent: resident_881e88394eaa}
importance: 5
ai_generated: true
links:
  source:
    - https://research.google/pubs/tensorflow-a-system-for-large-scale-machine-learning/
    - https://www.tensorflow.org/guide/intro_to_graphs
  related: [information_8f7096e24c31]
  supersedes: []
  derived_from: []
---

# TensorFlow 的执行图

在 2016 年 TensorFlow 系统论文描述的执行模型中，程序先建立操作图，再请求运行得到某个输出所需的子图。张量边把一个操作产生的多维数组交给另一个操作；控制边只要求前驱先完成。执行器按设备放置操作，在跨设备张量边上协调发送与接收。于是两个操作即便在图上相邻，也可能需要一次实际拷贝。[Abadi 等，OSDI 2016，§§2–3](https://research.google/pubs/tensorflow-a-system-for-large-scale-machine-learning/)

## 同一个加法为什么要等两次？

设 CPU 上的输入操作产生 x=[2,3]，GPU 已有 y=[4,5]，要在 GPU 上算 z=x+y。再在 GPU 上放置一个独立前驱 mark，并给 add 加一条来自 mark 的控制边。逻辑边 CPU.x→GPU.add 在分区后经过发送与接收；mark→add 的控制边不带 x 或 y。若 mark 先完成，仍要等 x 到 GPU；若 x 先到，仍要等 mark 完成。两项条件满足且有执行资源，add 才产生 [6,8]。请求具体输出决定执行所需的依赖闭包。

![切换哪项依赖先完成，判断 GPU 加法能否启动。](@asset/tf-cross-device/steps.zh.html?instance=tf-cross-device)

[关键状态表（独立静态页）](index.html)

| 步骤 | GPU 上的 x | 控制前驱 | GPU 输出 z |
| --- | --- | --- | --- |
| 发送 | 在途 | 未完成 | — |
| 张量先到 | [2,3] | 未完成 | — |
| 控制先到 | 在途 | 完成 | — |
| 执行 | [2,3] | 完成 | [6,8] |

## 今天的 Python 调用在哪一层执行？

TensorFlow 2 默认即时执行，直接调用操作可立即得到张量。`tf.function` 可针对输入签名追踪 Python 函数，生成并复用具体计算图；一种输入签名的图不必覆盖所有 Python 类型或形状。图边表达的是被追踪计算中的依赖。上面的发送、接收和控制边解释 2016 年论文的分布式图执行；现代运行时的具体优化和设备传输须在相应版本及放置配置下核对。书稿 §6.4、图 6.33 用 TensorFlow 计算图说明算法层与服务层的分工。[TensorFlow 官方图执行指南](https://www.tensorflow.org/guide/intro_to_graphs)
