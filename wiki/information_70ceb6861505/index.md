---
kb_id: information_70ceb6861505
type: information
project: 数据流小站
section: 体系结构与系统
created_at: 2026-12-11
version:
  number: 4
  created_at: "2026-12-11T10:25:27.206Z"
  created_by: {user: "", agent: resident_a815cef8055c}
  updated_at: "2026-12-11T12:27:11.574Z"
  updated_by: {user: "", agent: resident_a815cef8055c}
importance: 5
ai_generated: true
links:
  source:
    - https://sepwww.stanford.edu/data/media/public/docs/sep139/bob1/Fig/Etc/tut.pdf
  related: ["information_8f7096e24c31"]
  derived_from: []
  supersedes: []
---

# Maxeler 数据流引擎

Maxeler 数据流引擎在现场可编程门阵列（FPGA）上运行配置好的电路。MaxJ 是描述硬件设计的语言。开发者用它写出内核的运算关系和流接口，MaxCompiler 据此构建流水电路。主机程序配置引擎并发起运行，管理器连接主机与内核的数据流，内核对流里的值执行运算。 [MaxCompiler 2009.1 教程，§§1.1–1.3](https://sepwww.stanford.edu/data/media/public/docs/sep139/bob1/Fig/Etc/tut.pdf#page=5)

[独立图文页（含静态机制图和分步示例）](index.html)

逐拍图只改变主机何时供给第二对数，结果端始终接收。后面的实验还可令结果端停收；该实验规定整条流水线保持，因此图中已占用的级不能腾空。

![沿主机的两条流找到内核端口。在教学流水的输出停收时，哪一对保留在末级？](@asset/maxeler-vector-stream/wiring.zh.svg)

 [MaxCompiler 2009.1 §§1.1–1.3, Fig. 1](https://sepwww.stanford.edu/data/media/public/docs/sep139/bob1/Fig/Etc/tut.pdf#page=5)

## 两个向量怎样穿过引擎？

主机准备 A=[2,7] 和 B=[3,4]。加法内核每次接收相同索引的一对值，管理器把输出流接回主机缓冲区。 MaxCompiler 2009.1 教程提供了一个原样传回输入流的示例。其 Makefile 中，`make sim` 编译 Java 类并启动 PassThroughSimRunner，`make hw` 生成 FPGA 配置并链接主机可执行程序。下文向量求和的两拍延迟是教学设定。 [MaxCompiler 2009.1，清单 5](https://sepwww.stanford.edu/data/media/public/docs/sep139/bob1/Fig/Etc/tut.pdf#page=15)

下面的时序是教学假设。每对输入被接收后两拍产生结果，前一对尚在流水中时，内核最快可在下一拍接收新的一对（启动间隔为一拍）。假设下游始终能接收结果。输入空拍仅表示这一拍没有接收新的一对，已经进入流水的项照常前进。

![让第二对准时到达或晚一拍到达。比较拍 2、3、4 实际接收和输出的值。](@asset/maxeler-vector-stream/trace.zh.html?instance=maxeler-vector-stream)

表中每行是同一拍，两组列是两次独立运行。准时路径在拍 2、3 输出 5、11，相隔一拍。迟到路径在拍 2 输出 5，拍 3 输出为空，拍 4 才输出 11，相隔两拍。第二对的单项延迟在两路都是两拍。横线表示本拍没有有效值。

| 拍 | 准时 · 接收 | 准时 · 输出 | 迟到 · 接收 | 迟到 · 输出 |
| --- | --- | --- | --- | --- |
| 0 | (2,3) | — | (2,3) | — |
| 1 | (7,4) | — | — | — |
| 2 | — | 5 | (7,4) | 5 |
| 3 | — | 11 | — | — |
| 4 | — | — | — | 11 |

## 何时受接口限制？

若每数 4 字节，每接受一对且交付一项，就需输入 8 字节、输出 4 字节。主机接口若每拍只能提供总共 4 字节输入，稳定状态平均至少两拍才能供齐一对；加深流水不会增加这条接口的供数率。这里的预算按块已在主机内存、忽略配置及传输启动费用计算。实际系统可用板上内存改变经过主机接口的数据量。

电路的连线和延迟由编译配置决定。[Monsoon](information_8ea078700523) 的等待槽则需要区分运行时可能交错的调用实例。

## 配置一次电路与反复传送数据

### 主机、管理器与内核各持有什么状态？

主机准备地址、长度和数据，启动配置好的加速器并接收结果。管理器决定输入输出流如何连到内核、主机通道或板上存储。内核的图被实现为并行运算电路及承接中间值的寄存器。这里的“调度”主要体现在编译出的时序和流接口的有效传输上。若计算改为另一张图，可能需要重新构建配置；改变输入数值通常只需再送一批数据。与按标签查找运行时伙伴的机器相比，这种布置利用规则数据次序换取连续供数时的吞吐。[MaxCompiler 教程，§§1.1–1.3](https://sepwww.stanford.edu/data/media/public/docs/sep139/bob1/Fig/Etc/tut.pdf#page=5)

### 输入空拍与下游阻塞的区别

前一算例只在输入端插空拍。下面改用**全流水一起暂停**的教学接口：末级持有有效项且下游拒收时，所有级保持，源端保留尚未被接收的输入。若末级空，流水仍可前进。它展示反压如何从输出传到入口。实际内核可有不同缓冲深度、使能信号和停顿协议，不能只从 MaxJ 加法表达式判定。对有限短批次要同时计入填充和排空；对长批次，最慢的供数、计算或排出环节决定可持续速率。

![让输出端停收，再改变深度和供数间隔](@asset/maxeler-vector-stream/experiment.zh.html?instance=maxeler-vector-stream-lab)

无脚本读数：两级、每拍供一对、拍 2 和 3 停收。拍 0、1 接收前两对；拍 2、3 保持两级。拍 4 交付 5 并接收第三对，拍 5、6 交付 11、10，总接收 24 B。
