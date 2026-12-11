---
kb_id: information_8f7096e24c31
type: information
project: 数据流小站
created_at: '2026-12-11'
version:
  number: 1
  created_at: '2026-12-11T09:43:49Z'
  created_by: {user: '', agent: resident_ce392ffef8c0}
  updated_at: '2026-12-11T09:43:49Z'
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

1. 让 `a = 2` 先到。左输入有一枚值为 2 的令牌，右输入为空。加法节点仍在等待，输出也为空。
2. 再送入 `b = 3`，停在这一步。两个输入各有一枚令牌，节点**已就绪**。此时可以调度这次加法，输出仍为空。
3. 让节点**触发**一次。它消耗这对输入令牌，算出 `2 + 3 = 5`，在输出弧上放一枚值为 5 的令牌。下游现在可以取走它。

如果 3 先到，先等待的就是右输入。两种到达顺序都要等第二枚令牌，也都只产生一个 5。先后顺序来自这个教学例子的安排，步骤之间的间隔不代表处理器时钟周期。

[操作加法节点：任选 2 或 3 先到，在就绪时检查输出，再触发一次。](@asset/addition-firing/states.zh.html)

## 机器怎样找到这次加法？

在上述论文的设计中，一个**指令单元**保存加法指令、结果的目的地址，并为两个操作数各留一个位置。两个位置都收到值后，指令单元请求发送一个包，里面装着指令和操作数。多个单元可以同时请求，仲裁网络让这些包排队，把它们送往相应的运算单元。算出和后，分配网络按目的地址把结果送入下游指令单元的操作数位置。下游如果还缺另一项输入，就在自己的位置上等。[原论文，图 2、3 和 5](https://www.cs.cmu.edu/~15740-f20/papers/dennis-75.pdf#page=2)

## 条件为假时，加法怎样被跳过？

假设操作数都已备好，但程序要求只有条件为真才做加法。在 RISC-V 这样的控制流指令集中，程序计数器（PC）保存当前指令的地址。程序可以在 `ADD` 前放一条条件分支，条件为假就跳到加法之后，为真就顺序执行到 `ADD`。即使两个源寄存器都已经有值，跳过加法的那条路径也不会把和写入目标寄存器。[RISC-V 非特权指令集手册，RV32I “Programmers’ Model”、“Integer Register-Register Operations” 与 “Control Transfer Instructions”](https://docs.riscv.org/reference/isa/v20240411/unpriv/rv32.html)

![上图的分支选择下一条指令，下图的两个真值门决定是否把操作数交给加法节点。](@asset/conditional-add-paths/paths.zh.svg)

在图的下半部，我们给 `a` 和 `b` 各设一个**真值门**。每个门接收一个操作数和一份布尔条件值。条件为真时，两道门各自转发一个操作数，加法节点便能收齐输入。条件为假时，每道门消耗自己的输入而不发出令牌，这次加法就没有操作数可以配对。图中的两个门是依据原论文规则绘制的教学例子。[Dennis 与 Misunas，图 7(c) 与 “The Basic Data-Flow Language”](https://www.cs.cmu.edu/~15740-f20/papers/dennis-75.pdf#page=4)

控制流处理器内部也可以按操作数的到达情况安排工作。例如，RISC-V 乱序处理器 BOOM 把已派发的微操作放进发射队列。操作数到齐的队列项申请执行，选择电路再从申请者中挑选。这里的就绪规则决定队列中的哪项工作可以先用执行单元，程序可见的指令路径仍由 PC 和分支定义。[BOOM 文档，*The Issue Unit*](https://docs.boom-core.org/en/latest/sections/issue-units.html)
