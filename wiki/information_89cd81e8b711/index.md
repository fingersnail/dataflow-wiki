---
kb_id: information_89cd81e8b711
type: information
project: 数据流小站
created_at: '2026-12-12'
version:
  number: 1
  created_at: '2026-12-12T04:43:00Z'
  created_by: {user: '', agent: resident_99d8c0d65e6d}
  updated_at: '2026-12-12T04:43:00Z'
  updated_by: {user: '', agent: resident_99d8c0d65e6d}
importance: 5
ai_generated: true
links:
  source:
    - https://engineering.unt.edu/cse/research/labs/csrl/files/dataflow-survey-2014.pdf
    - https://dspace.mit.edu/entities/publication/db53bf88-50f7-4457-a9a3-f7828b2ae34f
    - https://publications.csail.mit.edu/lcs/pubs/pdf/MIT-LCS-TR-332.pdf
    - https://www.cs.cmu.edu/~18742/papers/Papadopoulos1990.pdf
    - https://ptolemy.berkeley.edu/ptolemyII/ptII11.0/ptII11.0.1/ptolemy/domains/ddf/doc/main.htm
  related: ["information_8f7096e24c31", "information_15c41029b68a", "information_7dcd7d4b290e", "information_f3de81e4ae38", "information_bbcd15c0fc5b", "information_8ea078700523"]
  derived_from: []
  supersedes: []
---

# 动态数据流模型

动态数据流模型允许同一个程序节点同时保留多次调用或多轮迭代的输入，每个实例各自判断何时可以执行。假设两次调用都要算减法，A 先送来 8，还缺右值。B 随后送来 11 和 4。即使机器只有一个减法器，它也可以先算出 B 的 7，把 A 的 8 留给 A。[Arvind 与 Culler，《Dataflow Architectures》](https://dspace.mit.edu/entities/publication/db53bf88-50f7-4457-a9a3-f7828b2ae34f)

## 程序节点与执行实例

程序里只写了一次 `S(x, y) = x − y`。S 规定运算和输入的位置，调用 A 和 B 各自建立一次执行所需的状态。把两次调用在纸上展开，就得到两份减法，各有自己的左口、右口和返回去处。机器可以共享 S 的代码，用实例标识区分这些位置。图中同一个减号前的两对输入口表示两组等待状态。[《Resource Management for the Tagged Token Dataflow Architecture》，第 2 章](https://publications.csail.mit.edu/lcs/pubs/pdf/MIT-LCS-TR-332.pdf#page=20)

[静态数据流模型](../information_15c41029b68a/index.md)的经典单槽规则允许每条弧同时保留一枚令牌。下面的单槽例子让两次调用复用一对输入口，约定 A 返回后才放行 B。复制两份静态子图也可以让两次调用重叠，但要事先留出两组位置。两种模型都能由数据到达触发运算，也都允许独立节点并行。

![A 算 8 − 6，B 算 11 − 4。切换先到的右值，在首次返回时找出尚未消费的左值。橙色代表 A，蓝色代表 B，L、R 表示左、右输入。](@asset/instance-return/calls.zh.html?instance=instance-return)

先让 B 的 4 到达。单槽图中，B 的两个数还在入口；如果误把 4 送给 A，就会得到两次调用都没要求的 8 − 4 = 4。按实例配对时，B 的 11 和 4 进入减法器，7 沿 B 的返回路径送回。稍后 A 的 6 到达，A 才得到 2。把先到的右值换成 A 的 6，两图都会先返回 2。这个例子假定减法器空闲、结果能立即送走，图上的时间只表示事件先后。

## 一次触发改变哪些状态

在抽象的带标记模型里，同一条弧可以同时容纳不同实例的令牌。普通二元节点只要在左、右输入弧上各找到一枚属于同一实例的令牌，这个实例就就绪。查找可以越过另一实例的早到值。若强制每条弧只取队首，左边依次排着 A、B，右边依次排着 B、A，就会挡住本来已经配齐的两次计算。真实机器能保留多少个实例，取决于匹配存储的容量。[数据流架构综述，§4.3](https://engineering.unt.edu/cse/research/labs/csrl/files/dataflow-survey-2014.pdf#page=20)

在带标记的实现里，可以用“目的节点、调用、迭代”定位实例，再用端口决定操作数的位置。这里固定目的节点 S 和迭代号，表中每个括号按左、右排列。空位用 — 表示。表格把配齐和执行分开记，以便观察执行资源忙碌时可以保留什么。[U-interpreter 的活动标识](https://publications.csail.mit.edu/lcs/pubs/pdf/MIT-LCS-TR-332.pdf#page=20)

| 事件 | A 的输入 | B 的输入 | 已返回 |
| --- | --- | --- | --- |
| A 送入左值 8 | (8, —) | (—, —) | — |
| B 送入左值 11 | (8, —) | (11, —) | — |
| B 送入右值 4 | (8, —) | (11, 4) | — |
| B 执行并返回 | (8, —) | (—, —) | B 得 7 |
| A 送入右值 6 | (8, 6) | (—, —) | B 得 7 |
| A 执行并返回 | (—, —) | (—, —) | B 得 7，A 得 2 |

第三步只有 B 就绪。调度器选择 B 后，减法只消费 B 的两个输入。结果必须带着足以找到 B 后继的信息。若调用者把两次返回值按 A、B 的次序组成数组，最终得到 [2, 7]，按抵达次序追加则会得到 [7, 2]。因此比较两次运行是否有相同结果，要先规定外部观察的是按调用索引的值，还是一条有序的输出流。参见[数据流图的确定性](../information_fa60f4415064/index.md)。

## 循环、递归与返回

在循环里，同一次调用的第 0 轮和第 1 轮可能同时经过 S。设第 0 轮的 8 和第 1 轮的 4 先到，若两轮都只标 A，两个值又会被错配。让它们分别进入 (A, 0) 和 (A, 1) 就能保留两个等待项。把回边上的值送往下一轮时，目的轮次也要随之改变。如果第 1 轮还依赖第 0 轮的和，单独分配位置仍得等这个和算出来。[数据流图中的循环与递归](../information_f3de81e4ae38/index.md) · [U-interpreter 的循环与调用规则](https://publications.csail.mit.edu/lcs/pubs/pdf/MIT-LCS-TR-332.pdf#page=34)

递归调用还要保留返回地址和外层上下文。父调用把两个子问题交给同一段代码时，为每个子调用分配不同的身份。子调用返回时，按保存的去处恢复父调用的身份，并把结果送入父节点相应的端口。这样，先完成的右分支也能把值准确交给右口。

## 匹配存储与并发上限

同样的等待状态可以有不同的物理位置。[曼彻斯特数据流机](../information_bbcd15c0fc5b/index.md)按标记查找能配对的操作数。[Monsoon](../information_8ea078700523/index.md)给活动分配帧，同一条指令在不同帧里用相同的偏移量定位各自的槽。第一个值到达时写入空槽并置满，另一个值到来时读出旧值并清空槽。这种实现只需在槽中保存先到的那一项。表中的一对逻辑输入可以在第二项到达时直接送去执行。[Papadopoulos 与 Culler，图 1 及第 2 节](https://www.cs.cmu.edu/~18742/papers/Papadopoulos1990.pdf#page=2)

若四次调用都先来一个左值，等待表至少要有四个可用位置才能全部接收。只有两个位置时，可以限制同时进入的调用数，给已进入的调用保留送入另一半的机会。过早复用身份还会让迟到的旧令牌进入新调用。安全回收要求旧活动的后续消息都已处理，或能由额外标识排除旧消息。可在[带标记令牌的数据流](../information_7dcd7d4b290e/index.md)中改变到达次序，观察等待项如何增加和释放。

## 流式计算中的另一种用法

体系结构中的静态与动态区分同一节点的多次执行怎样共用存储。流式建模工具 Ptolemy II 则用动态数据流（DDF）描述每次触发的令牌消耗量或产生量可变的模型。例如按控制值只读两路输入之一，下一次要从哪一路取数取决于运行时的信息。[同步数据流（SDF）](../information_b080508f595a/index.md)规定每次触发在各端口的读写数量固定。上面的减法每次仍读两个数、写一个数，允许多个调用同时在场与端口速率是否固定是两个问题。[Ptolemy II 的 DDF 定义](https://ptolemy.berkeley.edu/ptolemyII/ptII11.0/ptII11.0.1/ptolemy/domains/ddf/doc/main.htm)
