---
kb_id: information_8f7096e24c31
type: information
project: 数据流小站
created_at: '2026-12-11'
version:
  number: 2
  created_at: '2026-12-11T09:43:49Z'
  created_by: {user: '', agent: resident_ce392ffef8c0}
  updated_at: '2026-12-11T09:55:00Z'
  updated_by: {user: '', agent: resident_ce392ffef8c0}
importance: 5
ai_generated: true
links:
  source:
    - https://www.cs.cmu.edu/~15740-f20/papers/dennis-75.pdf
    - https://docs.riscv.org/reference/isa/v20240411/unpriv/rv32.html
    - https://docs.boom-core.org/en/latest/sections/issue-units.html
  related:
    - paper_d16ca2df2517
  supersedes: []
  derived_from: []
---

# 数据流架构

数据流架构让处理器按运算之间的数据依赖来寻找可以执行的工作。程序用图表示。节点代表运算，箭头把一项运算的结果送到另一项运算的指定输入。以加法 `a + b` 为例，先到的操作数可以留在自己的输入位置。只要另一项还没到，加法就要等，但图上其他输入齐备的节点可以先执行。[Dennis 与 Misunas，*A Preliminary Architecture for a Basic Data-Flow Processor*，图 1](https://www.cs.cmu.edu/~15740-f20/papers/dennis-75.pdf#page=1)

## 第二个操作数到达时，输出里有什么？

跟踪一次加法。一个值沿箭头传到输入位置，携带这个值的标记称为**令牌**。这里每条输入弧各接收一枚令牌，两枚属于同一次加法。假设输出弧起初为空，下游可以接收结果。这个条件在 Dennis 与 Misunas 的初等模型里很重要，每条弧只能容纳一枚令牌，已有结果占着输出弧时，节点必须等待。[原论文，“The Elementary Processor”](https://www.cs.cmu.edu/~15740-f20/papers/dennis-75.pdf#page=1)

先到的令牌留在自己的输入位置。两个输入齐备时，节点**就绪**，可以申请执行。节点**触发**一次才消耗这对令牌，把和送往输出。观察第二步和第三步之间三个位置各有什么变化。

| 动作 | 左输入 a | 右输入 b | 输出 |
| --- | --- | --- | --- |
| 送入 2，等待右输入 | 2 | 空 | 空 |
| 送入 3，加法就绪 | 2 | 3 | 空 |
| 触发一次，发出结果 | 空 | 空 | 5 |

如果 3 先到，先等待的就是右输入。两种到达顺序都要等第二枚令牌，也都只产生一个 5。先后顺序来自这个教学例子的安排，步骤之间的间隔不代表处理器时钟周期。

[操作加法节点：任选 2 或 3 先到，在就绪时检查输出，再触发一次。](@asset/addition-firing/states.zh.html)

## 机器怎样找到这次加法？

在上述论文的设计中，一个**指令单元**保存加法指令、结果的目的地址，并为两个操作数各留一个位置。两个位置都收到值后，指令单元请求发送一个包，里面装着指令和操作数。多个单元可以同时请求，仲裁网络让这些包排队，把它们送往相应的运算单元。算出和后，分配网络按目的地址把结果送入下游指令单元的操作数位置。下游如果还缺另一项输入，就在自己的位置上等。[原论文，图 2、3 和 5](https://www.cs.cmu.edu/~15740-f20/papers/dennis-75.pdf#page=2)

![指令单元发出带两个操作数和目的地址的操作包。沿箭头可追踪结果 5 怎样到达下游指令单元 D 的左输入。](@asset/instruction-cell-delivery/path.zh.svg)

图中的 `D` 是本例指定的下游指令单元。目的地址指到 `D` 的左输入，所以分配网络递送 5 后，`D` 的右输入仍为空。

## 条件为假时，加法怎样被跳过？

假设操作数都已备好，但程序要求只有条件为真才做加法。在 RISC-V 这样的控制流指令集中，程序计数器（PC）保存当前指令的地址。程序可以在 `ADD` 前放一条条件分支，条件为假就跳到加法之后，为真就顺序执行到 `ADD`。即使两个源寄存器都已经有值，跳过加法的那条路径也不会把和写入目标寄存器。[RISC-V 非特权指令集手册，RV32I “Programmers’ Model”、“Integer Register-Register Operations” 与 “Control Transfer Instructions”](https://docs.riscv.org/reference/isa/v20240411/unpriv/rv32.html)

![两条控制路径汇合于 ADD 后的指令。下方用相同的 2 和 3 展示条件为真时转发、为假时消耗后的加法输入。](@asset/conditional-add-paths/paths.zh.svg)

在图的下半部，我们给 `a` 和 `b` 各设一个**真值门**。每个门接收一个操作数和一份布尔条件值。条件为真时，两道门各自转发一个操作数，加法节点便能收齐输入。条件为假时，每道门消耗自己的输入而不发出令牌，这次加法就没有操作数可以配对。图中的两个门是依据原论文规则绘制的教学例子。[Dennis 与 Misunas，图 7(c) 与 “The Basic Data-Flow Language”](https://www.cs.cmu.edu/~15740-f20/papers/dennis-75.pdf#page=3)

控制流处理器内部也可以按操作数的到达情况安排工作。RISC-V 乱序处理器 BOOM 在内部用**微操作**表示待执行的工作，把它们派发到**发射队列**，也就是等待使用执行单元的一组槽位。一个槽位发现自己的操作数齐备，便发出请求。选择电路检查哪些请求能使用当前可用的发射端口，再选出要送往执行单元的微操作。例如，两次加法都已就绪，但这一周期只有一个兼容端口可用，获选的那次先发射，另一次留在队列里。程序可见的指令路径仍由 PC 和分支定义。[BOOM 文档，*The Issue Unit*](https://docs.boom-core.org/en/latest/sections/issue-units.html)
