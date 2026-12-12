---
kb_id: information_dcaa735f7e61
type: information
project: 数据流小站
section: 体系结构与系统
created_at: '2026-12-12'
version:
  number: 1
  created_at: '2026-12-12T05:17:27Z'
  created_by: {user: '', agent: resident_99d8c0d65e6d}
  updated_at: '2026-12-12T05:17:27Z'
  updated_by: {user: '', agent: resident_99d8c0d65e6d}
importance: 4
ai_generated: true
links:
  source:
    - https://web.stanford.edu/~mgao12/pubs/tetris.asplos17.pdf
  related: ["information_fee78f936173","information_58c9ae604153","information_2dfd775baf33","information_d29d074116b4"]
  derived_from: []
  supersedes: []
---

# TETRIS 与三维存储中的累加

TETRIS 是一种把神经网络计算阵列放在三维堆叠存储器逻辑层的加速器设计。它还把部分和的更新移到 DRAM 一侧。假设存储器里已有 12，阵列又算出 6。把 6 送上去就能在原处得到 18，旧值 12 可以留在存储层。[Gao 等，ASPLOS 2017，第 3 节](https://web.stanford.edu/~mgao12/pubs/tetris.asplos17.pdf)

## 从一个存储分区到一颗处理单元

一摞 DRAM 芯片沿竖直方向分成多个独立控制的分区，论文称为 vault。一个分区跨过多层 DRAM，内部多个存储体共用一组硅通孔（TSV）。逻辑层为各分区配备存储控制器、神经网络引擎和连接其他分区的路由器。跨分区访问经过二维网格。

在引擎内部，一个共享缓冲区向二维处理单元阵列供数。每个处理单元有自己的寄存器文件和定点运算单元。这一级与 [Eyeriss](../information_fee78f936173/index.md) 的结构相近。区别在于 TETRIS 可以借助高带宽的垂直通道缩小共享缓冲区，把更多逻辑面积用于计算。缓冲区变小也带来代价，一部分尚未完成的输出得先存回 DRAM。[系统与分区内的引擎，图 2、3](https://web.stanford.edu/~mgao12/pubs/tetris.asplos17.pdf)

![以两个相邻分区为例。沿橙线从存储体读出权重 3，再在引擎内跟踪它与输入 4 相乘。阵列只画出局部。](@asset/vault-sum/structure.zh.html?instance=vault-sum-structure)

## 追踪一个输出位置

把一次点积拆成两段。第一段算出 3 × 4 = 12，已经离开逻辑层。第二段算出 2 × 3 = 6。后续运算只需要完整的点积，所以可以把第二段当作对同一地址的增量。图只数这次更新穿过存储层和逻辑层分界的数值，忽略命令、地址和突发传输的其余位置。

![上方是存储层，下方是逻辑层。改变第二段的乘积，沿金色标记找出旧值与增量在哪一层相遇。](@asset/vault-sum/trace.zh.html?instance=vault-sum)

| 位置 | 取回再写 | DRAM 层累加 |
| --- | --- | --- |
| 旧值 12 | 下行到逻辑层 | 送入本层锁存器 |
| 新增量 6 | 留在逻辑层参加加法 | 上行到存储层 |
| 新值 18 | 经过 TSV 写回 | 在本层写回原地址 |

DRAM 层累加图采用论文图 5 的芯片层方案。在 DRAM 层靠近 TSV 的位置加入锁存器和加法器，控制器发出更新命令，存储体先读旧值，随后写新值。另一种设计为各个存储体分别配累加器，允许更多更新重叠，同时也要复制电路。[存内累加，第 3.3 节](https://web.stanford.edu/~mgao12/pubs/tetris.asplos17.pdf)

## 什么时候省不下这一次传输

若共享缓冲区能一直留住 12，阵列直接得到 18，只需最终写回一次。若下一步需要读取旧值做判断，只传增量又不够。图里的两次与一次只比较已经溢出到 DRAM 的部分和更新，不能据此把整层访存量减半。

[映射方案](../information_58c9ae604153/index.md)还要决定怎样拆分工作。按样本分给不同分区，多个引擎可以独立计算，但要在各处提供权重，单个样本也难以占满所有分区。按输入通道拆分则会为同一个输出产生多份部分和，必须安排归并。与同样使用存储分区的 [Tesseract](../information_2dfd775baf33/index.md) 相比，这里送到数据附近的操作专门针对累加。[跨分区切分，第 4.2 节](https://web.stanford.edu/~mgao12/pubs/tetris.asplos17.pdf)
