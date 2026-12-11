---
kb_id: information_b080508f595a
type: information
project: 数据流小站
created_at: '2026-12-11'
version:
  number: 5
  created_at: '2026-12-11T10:14:25Z'
  created_by: {user: '', agent: resident_ce392ffef8c0}
  updated_at: '2026-12-11T12:19:32Z'
  updated_by: {user: '', agent: resident_ce392ffef8c0}
importance: 5
ai_generated: true
links:
  source:
    - https://ptolemy.berkeley.edu/publications/papers/87/synchdataflow/
    - https://ptolemy.berkeley.edu/publications/papers/87/staticscheduling/
    - https://ptolemy.berkeley.edu/ptolemyII/ptII10.0/ptII10.0.1/ptolemy/domains/sdf/doc/main.htm
  related: ["information_15c41029b68a", "information_f570fed075a0"]
  derived_from: []
  supersedes: []
---

# 同步数据流（SDF）

**同步数据流**（Synchronous Dataflow，SDF）用图来描述重复处理一连串输入的计算。每个节点称为 *actor*，可以小到一个加法，也可以是一整段滤波程序。节点每执行一次称为一次**触发**。各输入端口每次取几枚令牌、各输出端口每次放几枚令牌，都在运行前给定。于是编译器可以在读到样本值之前，就算出每个节点要执行多少次、怎样安排次序以及通道需要多少空间。Lee 与 Messerschmitt 用这一模型研究多采样率数字信号处理。一枚令牌可以代表一个样本，也可以代表一帧数据。[Lee 与 Messerschmitt，*Synchronous Data Flow*](https://ptolemy.berkeley.edu/publications/papers/87/synchdataflow/)

## 一次触发读写什么？

边是一条先进先出通道（FIFO）。当节点的**每个**输入端口都已凑足本次所需的令牌，节点才有资格触发。触发从各输入队首消费约定的数量，并向各输出队尾追加约定的数量。节点可以保存内部状态，令牌的数值由计算决定。这里的“速率”以“枚／次触发”为单位。每秒处理多少样本还要知道输入速度、执行时间和可用硬件。[Lee 与 Messerschmitt，静态调度论文，模型与延迟](https://ptolemy.berkeley.edu/publications/papers/87/staticscheduling/staticscheduling.pdf#page=4)

以采样率转换为例。上采样器 U 每次读 1 枚、写 2 枚，收到 x 就发出 x、0。滤波器 F 每次读 1 写 1，把当前值与自己记住的前一值相加，初始前一值为 0。下采样器 D 每次读 3 枚，输出其中第一枚。三个输入 8、4、6 经 U 成为 `8,0,4,0,6,0`，经 F 成为 `8,8,4,4,6,6`，D 取出 `8,4`。数值随输入而变，每处理这三枚输入，U、F、D 的触发次数总是 3、6、2。这里用两项求和以便手算。实际转换器需按目标通带和阻带设计滤波器。

## 从速率求重复向量

对一条由 P 指向 C 的边，若 P 每次写 m 枚，C 每次取 n 枚，一个**周期**结束时要恢复期初队列的长度，就需满足 `m × qP = n × qC`。q 是各节点触发次数组成的**重复向量**。把每条边对应的式子一起求解，寻找各分量均为正的整数向量，再除以公因数得到最小的一组次数。也可一边写一行、一节点写一列，生产记正、消费记负，构成拓扑矩阵 Γ，求 `Γq = 0`。恢复的是每条队列的占用，队列里的样本值和滤波器的状态都可以更新。[Lee 与 Messerschmitt，平衡方程与调度](https://ptolemy.berkeley.edu/publications/papers/87/staticscheduling/staticscheduling.pdf#page=5)

上例给出 `2qU = qF` 和 `qF = 3qD`。最小正整数解就是 (3,6,2)。再看一个无法平衡的例子。P 向 C 连两条通道，在第一条上每次写 1，在第二条上每次写 2。C 每次从两条通道各取 1。两边分别要求 `qP=qC` 和 `2qP=qC`，所以没有全为正的解。把队列做得更大，可以多容纳一段积压，却不能让两条通道同时恢复原来的长度。

## 从次数找次序，再算缓冲

设一条通道从 P 通向 C。P 每次写 2，C 每次取 3。源端随时有数据，汇端随时接受结果，初始队列为空。从 (3,2) 个待完成的触发开始，每步选择一个还有剩余次数、所有输入都够用的节点，在纸上消费和产生令牌。若能完成全部次数且恢复期初占用，就得到一个可重复的顺序调度。下面的表把令牌依产生次序编号，假设一次触发结束后下一次才开始。

| 动作 | FIFO，从队首到队尾 | 占用 |
| --- | --- | --- |
| 起点 | 空 | 0 |
| P | 1, 2 | 2 |
| P | 1, 2, 3, 4 | 4 |
| C | 4 | 1 |
| P | 4, 5, 6 | 3 |
| C | 空 | 0 |

![逐步观察触发前后的 FIFO，比较两种合法次序的峰值。](@asset/sdf-two-three/steps.zh.html?instance=sdf-two-three)

顺序 `P P C P C` 的队长峰值是 4，`P P P C C` 的峰值是 6。这就是两种顺序各自所需的槽数，以每批输出须一次写入的实验约定为准。如果只有 3 个槽，第一次 P 写后还剩一个空槽，容不下下一批两个值，此时 C 又不足三枚可读。这个停顿来自具体容量。[Lee 与 Messerschmitt，节点的可执行条件和顺序调度](https://ptolemy.berkeley.edu/publications/papers/87/staticscheduling/staticscheduling.pdf#page=6)

实验中把生产量和消费量分别设为 4、6，应用参数。最小次数仍是 (3,2)。先给 8 个槽并执行 `P P C P C`，队长依次为 4、8、2、6、0。再设 7 个槽并重新开始，观察第一批写入后两个按钮各报告什么。

![改变端口速率与通道容量，查看重复向量、实际触发次数和缓冲峰值。](@asset/sdf-two-three/lab.zh.html?instance=sdf-two-three-lab)

## 初始令牌、反馈与死锁

在一个两节点的环里，A、B 每次都先从对方取 1 枚，再发回 1 枚。向量 (1,1) 满足平衡方程，但两条队列起初都空，哪个节点都不能先动。若在 B→A 上放一枚初值 5，A 和 B 都执行“输入加 1”，则 A 能先送出 6，随后 B 能送回 7。完成一个周期后，原通道仍有一枚令牌，下一轮可从 7 继续。弧上标出的 d 个样本延迟表示初始队列里有 d 枚可消费的令牌，计算数值时还要给出这 d 个初值。[Lee 与 Messerschmitt，初始样本与死锁示例](https://ptolemy.berkeley.edu/publications/papers/87/staticscheduling/staticscheduling.pdf#page=7)

## 编译、硬件映射和适用边界

Ptolemy II 的 SDF 调度器在初始化时计算触发顺序，执行器随后依次调用节点。一台处理器就能执行整张图。多处理器实现还需要给节点分配计算资源，为跨处理器边安排通信，考虑多个触发同时在途时的存储。重复向量能给出相对工作次数，单凭它无法得出流水线的时钟周期或实时截止时间。[Ptolemy II 的 SDF 域](https://ptolemy.berkeley.edu/ptolemyII/ptII10.0/ptII10.0.1/ptolemy/domains/sdf/doc/main.htm) · [Lee 与 Messerschmitt，多处理器调度](https://ptolemy.berkeley.edu/publications/papers/87/staticscheduling/)

[一般 Kahn 过程网络](../information_f570fed075a0/index.md)允许进程读取一个计数 n，再从另一个端口取 n 项。若一次触发有时输出一枚、有时丢掉输入而输出零枚，这个节点就没有固定输出率。可以改用支持动态速率的模型，或每次都发一枚带“有效”标志的令牌，再让下游处理标志。后一种建模办法会改变通道中传送的内容。在[静态数据流机器](../information_15c41029b68a/index.md)上，单槽和确认信号约束了节点何时可以再次写入。将 SDF 图映射到这类机器时，仍须为每条队列提供足够的实际存储。
