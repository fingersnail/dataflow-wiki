---
kb_id: information_e340c7a177fe
type: information
project: 数据流小站
created_at: '2026-12-11'
version:
  number: 2
  created_at: '2026-12-11T10:30:30Z'
  created_by: {user: '', agent: resident_ce392ffef8c0}
  updated_at: '2026-12-11T12:28:41Z'
  updated_by: {user: '', agent: resident_ce392ffef8c0}
importance: 5
ai_generated: true
links:
  source:
    - https://github.com/EPFL-LAP/dynamatic/blob/f34dadd3a11a729e9d41c843907aa422273e7530/integration-test/if_loop_1/if_loop_1.c
    - https://dynamatic.epfl.ch/papers/FPGA_20_Dynamatic_From_C_C_to_Dynamically_Scheduled_Circuits.pdf
  related: ["information_300c3a7f1b02"]
  derived_from: []
  supersedes: []
---

# 动态调度高层次综合（Dynamatic）

Dynamatic 是把 C/C++ 内核编译为动态调度电路的高层次综合工具。算子通过握手通道接收和交付令牌；某条分支实际被选中、数据已经到达、接收端也可接收时，相应的传递才能完成。对依赖运行时条件的循环，这使电路可以沿实际选择的路径推进。[Dynamatic 作者教程，图 1–2](https://dynamatic.epfl.ch/papers/FPGA_20_Dynamatic_From_C_C_to_Dynamically_Scheduled_Circuits.pdf#page=2)

## 源程序的顺序与电路的局部调度

编译器把数组读取、算术、比较、分支和循环携带的值转换成有依赖关系的操作。数组地址互不冲突时，下一项乘积可以在前一项的和交付之前算好；加法仍须获得上轮的和。若读写地址可能重叠，移动一次加载还必须保持源程序允许的内存次序。Dynamatic 的作者用控制和存储依赖解释为什么有些运行时调度能利用静态排程必须预留的空档。[作者教程](https://dynamatic.epfl.ch/papers/FPGA_20_Dynamatic_From_C_C_to_Dynamically_Scheduled_Circuits.pdf)

## 缓冲可以容纳提前工作，但反馈决定累加顺序

本实验为乘积设置可调的先进先出缓冲，为循环反馈留一格。每个按钮对应一次获准的传递；按键次数不代表 FPGA 时钟。比较器只在反馈槽为空时取走队首。即使乘积恰为 10、不调用加法器，旁路仍要交付旧和，才能完成该轮。加深缓冲允许更多独立乘法提前完成，也占用更多存储；它无法消除和对自身前值的依赖。[内核源程序](https://github.com/EPFL-LAP/dynamatic/blob/f34dadd3a11a729e9d41c843907aa422273e7530/integration-test/if_loop_1/if_loop_1.c)

![实验：有界缓冲中的循环累加](@asset/dynamatic-loop-stall/lab.zh.html?instance=dynamatic-loop-stall-lab)

容量 1，读 2 得 [10]；再读 3 受阻。比较 10 留待交付的 0，这时可读 3 得 [15]。接收 0 前不能比较 15；接收后比较 15 并接收，和为 15。再处理 4 得 35。容量改为 2，最初可同时排入 [10,15]，三轮最终仍为 35。

## 从一个循环追踪到一次握手

项目的 `if_loop_1` 逐个读取整数，为每项计算五倍值，只有乘积严格大于 10 才加到累加器。输入前三项取 2、3、4，`n=3`。按源程序复核得到 35。以下是从源码依赖画出的教学路径，实际编译可以改变算子、缓冲与布局。[固定版本的测试内核](https://github.com/EPFL-LAP/dynamatic/blob/f34dadd3a11a729e9d41c843907aa422273e7530/integration-test/if_loop_1/if_loop_1.c)

先看 `数组读取 → 乘 5 → 比较`。条件结果选择加法路径或保持旧和的旁路，两路在本轮出口汇合。循环头还要从反馈路径取得上一轮的和，因此即使下一次数组读取先完成，更新和的操作也要等前一次交付。图里只观察一条加法结果通道，括号中的值正在等接收者。

![让严格大于 10 的乘积进入加法，再分别观察接收端暂停和接收 15 的两步。](@asset/dynamatic-loop-stall/steps.zh.html?instance=dynamatic-loop-stall)

| 步骤 | 乘积 | 谓词 | 和／待交付 |
| --- | --- | --- | --- |
| 初始和 | — | — | 0 |
| i=0，走旁路 | 10 | F | 0 |
| i=1，加法输出被挡住 | 15 | T | 0 → (15) |
| 接收 15 | 15 | T | 15 |
| i=2，完成循环 | 20 | T | 35 |

在 `i=1` 时改变的是接收端是否愿意接纳 15。发送方已有有效数据，接收端未就绪时仍须保留这次传递；两边在有效时钟沿同时同意后才能消费它。若缓冲还有空位，上游仍可前进一段，缓冲满后等待才继续向上游传播。源程序没有写这个等待，它由综合后的通道和存储约束引出。[作者教程中的缓冲与反压，图 2](https://dynamatic.epfl.ch/papers/FPGA_20_Dynamatic_From_C_C_to_Dynamically_Scheduled_Circuits.pdf#page=2)

## 如何核对这条路径？

这里在普通 C 编译器中编译固定提交的内核函数，用长度 3 的整数数组及 `n=3` 执行得到 35。图中的停顿为人为指定的教学条件，未将它计作 RTL 仿真周期。Dynamatic 工具链的编译、仿真和综合是独立步骤，实际检查电路时可在图或波形中定位对应通道。CIRCT Handshake 词条讲述中间表示中的操作语义；本例讨论从源程序依赖到握手硬件的对应。[项目集成测试教程](https://github.com/EPFL-LAP/dynamatic/blob/f34dadd3a11a729e9d41c843907aa422273e7530/docs/GettingStarted/Tutorials/Introduction/Examples.md) · [CIRCT Handshake 方言](../information_300c3a7f1b02/index.md)
