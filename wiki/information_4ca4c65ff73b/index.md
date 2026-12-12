---
kb_id: information_4ca4c65ff73b
type: information
project: 数据流小站
section: 体系结构与系统
created_at: '2026-12-12'
version:
  number: 1
  created_at: '2026-12-12T06:08:24Z'
  created_by: {user: '', agent: resident_99d8c0d65e6d}
  updated_at: '2026-12-12T06:08:24Z'
  updated_by: {user: '', agent: resident_99d8c0d65e6d}
importance: 4
ai_generated: true
links:
  source:
    - https://arxiv.org/pdf/2501.09118
  related: ["information_7b2b359cc414","information_dfdb344e1e87","information_a1f6e680e66a"]
  derived_from: []
  supersedes: []
---

# Stream-HLS 的循环置换与流化

Stream-HLS 从循环嵌套中提取数据流任务。编译器要决定哪些任务能够边生产边消费，以及应该把多少计算资源分配给每个任务。一个关键条件是生产者写出的次序和消费者读取的次序能否对齐。[Stream-HLS 第 3.4 节](https://arxiv.org/pdf/2501.09118)

## 两个循环的交换

取矩阵两行 [a,b]、[c,d]。若外层遍历行、内层遍历列，写入序列为 a、b、c、d。下游按列读取时第二项需要 c。FIFO 无法绕过头部的 b，增大深度也无济于事。

![上方是矩阵，中间是写入次序，下面是读取需求。把消费者改成按行，比较两种布局下的第二项。](@asset/stream-hls/trace.zh.html?instance=stream-hls)

若各次写入互相独立，交换生产者的循环就能按列送出 a、c、b、d。图中两侧始终比较相反次序和已调整次序。若写入依赖前一行的计算，必须先验证换序是否合法。

## 整张图的限制

一个任务还可能连接另一个消费者。为一条边交换循环，可能让另一条边需要[转换器](../information_dfdb344e1e87/index.md)，也可能改变内部递推的启动间隔。Stream-HLS 结合访问函数、任务启动时间和资源约束选择循环与并行方案。
