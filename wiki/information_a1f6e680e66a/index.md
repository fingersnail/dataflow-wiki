---
kb_id: information_a1f6e680e66a
type: information
project: 数据流小站
section: 体系结构与系统
created_at: '2026-12-12'
version:
  number: 1
  created_at: '2026-12-12T05:45:39Z'
  created_by: {user: '', agent: resident_99d8c0d65e6d}
  updated_at: '2026-12-12T05:45:39Z'
  updated_by: {user: '', agent: resident_99d8c0d65e6d}
importance: 4
ai_generated: true
links:
  source:
    - https://arxiv.org/pdf/2509.13694
    - https://weiya711.github.io/publications/asplos2026step.pdf
  related: ["information_be15d788bc11","information_dfdb344e1e87","information_e76e8bc0d581","paper_6bba9f67474d"]
  derived_from: []
  supersedes: []
---

# StreamTensor 编译框架

StreamTensor 是面向数据流加速器的编译框架。它把张量怎样切片、各片按什么次序流过接口写入中间表示，让编译器在生成具体 FIFO 读写以前检查和调整算子连接。[Ye 等，MICRO 2025](https://arxiv.org/pdf/2509.13694)

## 形状相同，次序不同

设二维矩阵的两行是 [1,2]、[3,4]。生产者按行给出 1、2、3、4，消费者却希望按列取得 1、3、2、4。两端元素类型、形状和总长度都相同，直接连接后第二项却会错。

![比较两端各自需要的次序。把矩阵整体乘二，找出第一个不一致的位置。](@asset/stream-tensor/trace.zh.html?instance=stream-tensor)

## 从张量到硬件

编译器先将计算写成 MLIR 的 Linalg 运算。设计空间探索会比较不同的块大小、循环展开倍数和循环次序。例如把两个循环互换，可以改变生产者发送四个数的顺序。如果两端的次序均已选定，就要在它们之间解决冲突。

分块后，编译器用[迭代张量](../information_be15d788bc11/index.md)刻画迭代空间、切片和下标映射。在这一层可以融合生产者和消费者，或在需要改变次序的地方插入[布局转换器](../information_dfdb344e1e87/index.md)。多个相同的转换有机会先合并，再生成具体循环和缓冲。

图中按行发出的第二项是 2，按列读取时需要的却是 3。编译器从两端的下标映射发现差异，在两项任务之间生成转换器，按行写入暂存区，依次从位置 0、2、1、3 读出。若相邻的核可以融合，编译器还能让部分中间结果直接在片上传递，省去一次外存往返。

缓冲化之后的 stream 表示可变 FIFO，主要保留元素类型和深度。此时增加深度只能多存几项，不能纠正已经弄错的顺序。[论文第 3、4 节](https://arxiv.org/pdf/2509.13694)

## 生成并运行加速器

硬件的资源有限。多展开几路计算可能提高吞吐量，也会占用更多算术单元。编译器还要为核间的 FIFO 选择深度，给重排暂存区分配存储，生成搬运数据的 DMA 任务。在这一阶段，前面的次序约束落实成读写循环和具体的流接口。

最后，一侧生成供高层次综合工具处理的硬件代码，另一侧生成负责传输、启动内核和同步的主机程序。[论文的 FPGA 实验](https://arxiv.org/pdf/2509.13694)用 GPT-2、Qwen、Llama 和 Gemma 等模型评估整条编译流程。图中四个数只演示一条连接如何变换。

[STeP](../information_e76e8bc0d581/index.md) 同样处理流，但强调如何表达依数据变化的长度和分支。两者中的流具有不同的类型语义。
