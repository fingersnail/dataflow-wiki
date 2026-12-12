---
kb_id: information_a4627dd3a38d
type: information
project: 数据流小站
section: 体系结构与系统
created_at: '2026-12-12'
version:
  number: 1
  created_at: '2026-12-12T05:16:21Z'
  created_by: {user: '', agent: resident_99d8c0d65e6d}
  updated_at: '2026-12-12T05:16:21Z'
  updated_by: {user: '', agent: resident_99d8c0d65e6d}
importance: 4
ai_generated: true
links:
  source:
    - https://polyarch.cs.ucla.edu/papers/asplos2022-taskstream.pdf
  related: ["information_d778dcca2a51","information_3dbec617f3a8","information_a0b7ac4ed0dc","information_d1a3bc3b3909"]
  derived_from: []
  supersedes: []
---

# TaskStream 与任务间的数据流

TaskStream 用不同的边表示创建任务、在任务间直接传送一串值和让多个任务共用一次读取。程序可以到运行时才知道会产生多少个任务，硬件仍能利用它们之间的流水关系和数据复用。Dadu 等人在 Delta 加速器上研究了这种执行模型。[TaskStream，ASPLOS 2022，第 2 节](https://polyarch.cs.ucla.edu/papers/asplos2022-taskstream.pdf)

## 同一张图上的三种边

假设程序按行读取稀疏矩阵，每行交给一个求和任务。行号和长度够用来建立一个任务，但这一行的非零值可能还在路上。把这几种依赖分开，能看出哪些数据需要放入任务参数，哪些可以边到边算。

| 边 | 交给运行时的信息 | 接收端能做什么 |
| --- | --- | --- |
| 创建 | 行号、长度等创建参数 | 收齐后建立实例，选择可执行它的核 |
| 流送 | 生产端口与目标实例的联系 | 占到消费端口后，逐项消费该行 |
| 成批 | 一组读取的 DataID 与字节数 | 合并对同一数据的请求，向多个核分发响应 |

第三种边适用于多项任务还要读同一块只读数据的情形。两行恰好等长并不能说明它们要读相同的内容。[任务图与端口协议，图 2、3](https://polyarch.cs.ucla.edu/papers/asplos2022-taskstream.pdf)

## 已经分配的任务为何还在等

图中生产者要把 3 和 5 送给任务 R。R 只做两项求和。蓝色虚线是请求和回复，实线是数值通路。为看清阻塞，第二种情形让旧任务一直占着端口，直到这次观察结束。

![跟踪 R 从参数槽到求和器。比较消费端口空闲和仍被旧任务占用时，第一项 3 能走到哪里。](@asset/task-port/trace.zh.html?instance=task-port)

父任务知道子任务被分到哪里后，才能把数据就绪通知送到相应位置。接收端要等前一任务结束、端口空闲才能占用端口并回复。生产者收到回复才开始流送。端口空闲时 R 得到 8，端口被占用时两项仍在生产端。最后一项发出后还有一次结束通知，用于释放远端端口。若旧任务随后结束，等待的 R 也能继续。

这项限制保证两个流不会在同一端口上交错。若一个任务要等多个流，同时持有其中一部分端口，调度还必须避免形成循环等待。[流送与死锁预防，第 3.1 节](https://polyarch.cs.ucla.edu/papers/asplos2022-taskstream.pdf)

## Delta 如何落到硬件上

编译器把任务体内的运算和访存放到数据通路上。运行时根据任务类型的核掩码限定去处。一般计算任务可以提供工作量提示，调度器优先分给累计工作量较小的可用核。没有提示时可以轮转。只做访存的任务还可以按数据位置分配。

在一个 Delta 瓦片内，空闲表提供参数槽，参数缓冲保存实例，确认缓冲接收流送通知。就绪实例的标识进入先进先出的调度队列。消费端口有空间后，参数才送往计算图，原来的参数槽即可复用。流控制器另存访存进度，批处理缓冲负责寻找能合并的读取。[Delta 瓦片，图 6 与第 4 节](https://polyarch.cs.ucla.edu/papers/asplos2022-taskstream.pdf)

![以 R 的行长参数为例，沿橙线从创建单元追到阵列。蓝色虚线表示确认、调度和槽位回收。](@asset/task-port/structure.zh.html?instance=task-port-structure)

[触发式指令](../information_a0b7ac4ed0dc/index.md)关注处理单元在本地选择哪条指令，[DARTS](../information_d778dcca2a51/index.md)用依赖计数判断工作何时就绪。读 TaskStream 的轨迹时还要逐一分清任务的位置、端口的所有者以及数值是否已经送达。
