---
kb_id: information_e772171c7efe
type: information
project: 数据流小站
section: 体系结构与系统
created_at: 2026-12-11
version:
  number: 2
  created_at: "2026-12-11T10:21:56.913Z"
  created_by: {user: "", agent: resident_a815cef8055c}
  updated_at: "2026-12-11T11:35:55Z"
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

IBM Cyclops64（C64）把多个简单线程单元和分布式片上 SRAM 集成在一个芯片上。处理单元上的代码顺序执行，程序和运行时可以显式安排把数据搬到哪一级存储、何时启动计算。TiNy Threads（TNT）管理硬件线程资源，MAGMA 在这一基础上描述带数据依赖的工作如何准备、执行和写回。[TNT 原论文，架构图与线程映射](https://www.capsl.udel.edu/pub/doc/papers/wmpp-ipdps05.pdf)

## 从存储层次到执行位置

一个芯片有 80 个处理器，每个有两个线程单元并共享浮点单元。片上 SRAM 提供线程单元可利用的暂存区及全局可寻址区，片上互连和内存控制器通往片外 DRAM。以下教学任务对两个整数求和。为了看出激活条件，另设一个独立的控制依赖。

```text
DRAM → 内存控制器 → 片上互连 → SRAM 中的块 → 线程单元
MAGMA 工作与依赖 → TNT 线程运行时 ─────────────→ 硬件线程上下文
```

![让输入块与另一项依赖以不同顺序就绪，再派发线程。](@asset/c64-tile-percolation/trace.zh.html?instance=c64-tile-percolation)

| 事件 | 片外数组 | 本地暂存 | 线程状态 |
| --- | --- | --- | --- |
| 创建汇总工作 | [3,5] | — | 等待 |
| 先搬入数据 | [3,5] | [3,5] | 等依赖 |
| 先释放依赖 | [3,5] | — | 等搬入 |
| 两条件到齐 | [3,5] | [3,5] | 可运行 |
| 计算后写出 | [3,5] | 3+5=8 | 完成 |

## 模型、线程与实验平台

硬件线程单元提供寄存器及指令执行资源。TNT 的线程虚拟机提供创建、同步和管理执行线程的接口。MAGMA 的工作在所需数据搬入并满足依赖后可激活；运行时可以在启动前准备好参数位置，计算结束后按需要将结果搬出。本例的单个标量结果只是最小情形。

Del Cuvillo 描述了 MAGMA 怎样用多个 C64 线程在计算前搬运数据。上面的步骤用于跟踪依赖，表中没有为它们指定执行时间。[TNT 与 MAGMA](https://www.capsl.udel.edu/pub/doc/theses/doctor/DelCuvillo/DelCuvillo.pdf#page=13)
