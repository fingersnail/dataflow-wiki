---
kb_id: information_e772171c7efe
type: information
project: 数据流小站
section: 体系结构与系统
created_at: 2026-12-11
version:
  number: 4
  created_at: "2026-12-11T10:21:56.913Z"
  created_by: {user: "", agent: resident_a815cef8055c}
  updated_at: "2026-12-11T12:24:18.989Z"
  updated_by: {user: "", agent: resident_a815cef8055c}
importance: 5
ai_generated: true
links:
  source:
    - https://www.capsl.udel.edu/pub/doc/theses/doctor/DelCuvillo/DelCuvillo.pdf#page=13
    - https://www.capsl.udel.edu/pub/doc/papers/wmpp-ipdps05.pdf
  related: ["information_8f7096e24c31"]
  derived_from: []
  supersedes: []
---

# Cyclops64、TiNy Threads 与 MAGMA

IBM Cyclops64（C64）提供执行指令的硬件线程单元。TiNy Threads（TNT）管理软件线程与这些单元的映射。MAGMA（Memory Adaptive Multithreaded Architecture）是程序执行模型，允许程序指定一项工作要等哪些参数，以及输入块应先搬到哪一级存储。求和工作即使拿到了开始信号，也可能仍在等本地数据。[del Cuvillo，博士论文第 5、6 章](https://www.capsl.udel.edu/pub/doc/theses/doctor/DelCuvillo/DelCuvillo.pdf#page=60)

## 一个求和工作怎样占用线程单元？

假设片外动态随机存储器（DRAM）中有源数组 `[3,5]` 和单独的输出位置 `out`。片上静态随机存储器（SRAM）的一部分用作本地暂存区。本例要求把源数组复制到暂存区，并收到独立的控制信号。搬入完成后，运行时将本地副本的地址填入工作的参数槽。只有参数和控制依赖就绪、要求的数据也已在本地，这项工作才可运行。[del Cuvillo，§6.1.3，块传送与本地指针](https://www.capsl.udel.edu/pub/doc/theses/doctor/DelCuvillo/DelCuvillo.pdf#page=69)

```text
片外 DRAM 的源数组
  ↓ 经内存控制器、片上互连搬入
片上 SRAM 暂存块 → 本地指针 ┐
独立控制信号 ──────────────┴→ MAGMA 工作可运行
  ↓ TNT 管理的虚拟线程获得执行位置
一个 C64 处理器
  ├ T0：读取本地参数，执行整数加法
  ├ T1：另一个硬件线程单元
  └ T0、T1 共享一个浮点单元
```

图中的 T0 是为这个例子选取的空闲单元。派发前，求和工作只是在等待执行。派发后，计算线程才在 T0 上沿参数指针读取两个整数。加法产生本地和，随后写出操作把它复制到片外的 `out`。[del Cuvillo，§5.2.2–5.2.3，虚拟线程与调度](https://www.capsl.udel.edu/pub/doc/theses/doctor/DelCuvillo/DelCuvillo.pdf#page=57)

![改变输入块与控制信号的到达顺序。哪一步占用线程单元，哪一步才写入 out？](@asset/c64-tile-percolation/trace.zh.html?instance=c64-tile-percolation)

| 事件 | 片外源 | 本地输入 | 求和工作的状态 | 本地和 | 片外 out |
| --- | --- | --- | --- | --- | --- |
| 共同起点 · 创建求和工作 | [3,5] | — | 等块和信号 | — | — |
| 路径一 · 先搬入块 | [3,5] | [3,5] | 等信号 | — | — |
| 路径二 · 先送信号 | [3,5] | — | 等本地块 | — | — |
| 合流 · 补齐另一条件 | [3,5] | [3,5] | 可运行，尚未派发 | — | — |
| 派发给可用的 T0 | [3,5] | [3,5] | T0 读取 3、5 | — | — |
| T0 相加 | [3,5] | [3,5] | 本地和已就绪 | 8 | — |
| 写出到 out | [3,5] | [3,5] | 写出完成 | 8 | 8 |

表中两条路径从同一起点出发，任选其一，再接「合流」行往下读。两路都保留片外源数组。横线表示该位置尚无有效值。

## 两组模拟配置如何区分？

**2005 年 TNT 论文。** del Cuvillo 等在 §2 图 2 描述每片 75 个处理器、每处理器两个线程单元，共 150 个。§5.2 和表 1 给出实验平台，C 和 Fortran 编译器移植自 GCC 3.2.3，生成的程序在 FAST 模拟器上运行。文中的时间数据属于该配置下的模拟估计。[架构与图 2](https://www.capsl.udel.edu/pub/doc/papers/wmpp-ipdps05.pdf#page=2) · [§5.2 编译器](https://www.capsl.udel.edu/pub/doc/papers/wmpp-ipdps05.pdf#page=4) · [表 1 模拟参数](https://www.capsl.udel.edu/pub/doc/papers/wmpp-ipdps05.pdf#page=5)

**del Cuvillo 的博士论文。** §3.3 图 3.3 描述的配置为 80 个处理器，每个有两个线程单元，共 160 个。第 7 章的实验平台使用 Cyclops-64 工具集 2.4、C64 GCC 4.1 和 FAST。应按这套模拟环境解读该章的实验数据。上面的求和示例只跟踪值和执行次序。[图 3.3 芯片结构](https://www.capsl.udel.edu/pub/doc/theses/doctor/DelCuvillo/DelCuvillo.pdf#page=30) · [第 7 章实验平台，印刷页 85](https://www.capsl.udel.edu/pub/doc/theses/doctor/DelCuvillo/DelCuvillo.pdf#page=98)

## 线程位置与数据位置必须同时可用

### 软件线程给硬件的是什么？

C64 的线程单元保存寄存器并顺序取指。TNT 把虚拟线程的入口、参数及状态映射到可用的执行上下文，释放一个单元后可承接另一项工作。MAGMA 在这层之上描述何时可以启动一项计算。依赖已满足说明所需信息都已产生；一个指向片外数组的指针仍不能证明数组就在期望的本地存储层。带块同步的操作可以申请暂存、传送数据，再以本地地址填参数。延迟一次派发有时能换来整个循环的局部访问。[del Cuvillo，第 5–6 章](https://www.capsl.udel.edu/pub/doc/theses/doctor/DelCuvillo/DelCuvillo.pdf#page=69)

### 一次搬入可以服务几次扫描？

模型按固定顺序重复扫描只读块，累加器跨扫描保留。一次只能留住一个连续块片段，下一片覆盖上一片；最后一个片段仍驻留。容量足以装下整块时，后续扫描可直接复用。容量不足时，每轮回到首片都要重新搬入。每个整数四字节，表只累计输入流量，不计控制信号和最后的标量写出。若允许把循环换序，先把一个片段用完再换片，还能减少此例的流量；必须先确认不同扫描之间没有改变源数组的写操作。此处只推导字节数，不据此估计 FAST 周期数。

![改变块复用次数与暂存容量](@asset/c64-tile-percolation/experiment.zh.html?instance=c64-tile-percolation-lab)

无脚本读数：对 1、2、3、4 扫描三轮，累计和 30。暂存容量四字时只搬 16 B；两字时每轮两片，累计搬 48 B。两种分片交给计算线程的输入次序相同。
