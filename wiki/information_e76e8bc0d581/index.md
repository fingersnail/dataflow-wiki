---
kb_id: information_e76e8bc0d581
type: information
project: 数据流小站
created_at: '2026-12-12'
version:
  number: 1
  created_at: '2026-12-12T05:31:51Z'
  created_by: {user: '', agent: resident_99d8c0d65e6d}
  updated_at: '2026-12-12T05:31:51Z'
  updated_by: {user: '', agent: resident_99d8c0d65e6d}
importance: 4
ai_generated: true
links:
  source:
    - https://weiya711.github.io/publications/asplos2026step.pdf
    - https://arxiv.org/pdf/2509.13694
  related: ["information_98d33aadd2be","information_85e2c1bd916a","information_78a72c53c3aa","information_a1f6e680e66a","information_357a50203364","paper_651e6532d91d"]
  derived_from: []
  supersedes: []
---

# STeP 编程模型

STeP（Streaming Tensor Programs）用带有逻辑维度的流表示张量计算。程序可以预先给出算子和连接，而每个专家实际收到多少输入、每一行在哪里结束，留到数据到达时才知道。[Sohn 等，ASPLOS 2026，第 3 节](https://weiya711.github.io/publications/asplos2026step.pdf)

## 程序里的三种信息

流的秩和元素类型在编译时确定。元素可以是二维数据块、选择向量、只读缓冲区引用或它们组成的元组。数据块本身的行列与流的维度要分开数。例如把一个小矩阵当作一个元素，三个这样的小矩阵依次组成一个向量，流的秩仍为一。

[停止令牌](../information_98d33aadd2be/index.md)给出维度边界。把 2、3、4 看成三个单元素块，分成两行。用 Accum 沿最内层相加，初值为零。第一行只有 2 时输出 2、7。把行界移到 3 之后，输出就成了 5、4。总数和总和都没变。

![沿实线看数据，沿蓝色虚线看边界。把末项换成 6，比较两次行归约。](@asset/step-program/trace.zh.html?instance=step-program)

## 算子怎样接成程序

Map 逐项变换而保留形状。Scan 在每个输入后送出累积状态，Accum 在归约范围结束时给出结果。第二种分行若换成逐行 Scan，就会依次看到 2、5 和下一行的 4。把整个流先展平再做一次归约，则只剩一个 9。[算子语义，第 3.2 节](https://weiya711.github.io/publications/asplos2026step.pdf)

在专家层，[Partition](../information_85e2c1bd916a/index.md) 用选择向量分派数据，不同专家收到的块数可以不同。要多次读一段输入时，可先用 [Bufferize](../information_78a72c53c3aa/index.md) 保留它。用[动态分块](../information_357a50203364/index.md)适应实际长度，仍要给片上存储留出空间。

## 程序与实现的边界

逻辑流没有规定某个物理核必须执行哪一段，也没有给出具体时钟周期。论文分别提供符号形状分析和性能模拟。若问题是两个硬件算子以不同顺序遍历同一张量，可继续看 [StreamTensor](../information_a1f6e680e66a/index.md) 的布局表示。
