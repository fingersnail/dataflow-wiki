---
kb_id: information_fb15c8895d07
type: information
project: 数据流小站
created_at: '2026-12-11'
version:
  number: 3
  created_at: '2026-12-11T10:26:21Z'
  created_by: {user: '', agent: resident_ce392ffef8c0}
  updated_at: '2026-12-11T12:23:16Z'
  updated_by: {user: '', agent: resident_ce392ffef8c0}
importance: 5
ai_generated: true
links:
  source:
    - https://www.sable.mcgill.ca/~hendren/goodpubs.html
    - https://www.sable.mcgill.ca/~hendren/ftp/ying/pact96.ps.gz
  related: ["information_5bb3e31e1f33"]
  derived_from: []
  supersedes: []
---

# EARTH-C 编译器

EARTH-C 编译器把 C 及其并行扩展翻译为较低层的 Threaded-C。编译器分析哪些语句必须先后执行，将其划成可以连续运行的线程，再在跨线程依赖处生成传值和同步操作。EARTH 运行时可据这些操作安排已就绪的线程。[Hendren 等，*Compiling C for the EARTH Multithreaded Architecture*，作者论文目录](https://www.sable.mcgill.ca/~hendren/goodpubs.html)

## 依赖分析如何决定线程边界

在源程序中看到两个调用只是分析的起点。编译器须知道它们读取和写入哪些位置，包括指针可能指向同一对象的情形。两个只读同一值的计算可以重叠；若 F 更新 G 随后要读的位置，则存在从 F 到 G 的值依赖。不能证明两指针不同址时，保守地保留顺序可以保证原程序意义，也可能错失并行性。[EARTH 编译论文](https://www.sable.mcgill.ca/~hendren/ftp/ying/pact96.ps.gz)

## 跨线程传递与线程内顺序

下面的教学划分把 u、v 和 J 的等待位置归属于同一次调用。每个生产者写一个结果槽，只满足一项依赖。J 的计数为零后还要由运行时选择执行。若 F、G 可在同一线程内连续完成，临时值可以直接在局部流转；分成两条线程可以缩短独立工作路径，却引入结果发布和同步工作。实际划分必须把这些成本与可并发的工作量一起考虑。

![有共享写入时如何划分线程](@asset/earthc-thread-join/lab.zh.html?instance=earthc-thread-join-lab)

初值 2。独立版 G 可先算 4，F 给出 5，J 得 1。同址版 F 还把 5 写回，G 必须随后读 5 得 10，J 得 −5。把独立版的调度照搬过来会改变结果。

## 减法要等哪两个线程？

```c
int combine(int a, int b) {
    int u = f(a);
    int v = g(b);
    return u - v;
}
```

假设 `f` 和 `g` 是互不干扰的纯函数，无共享可变状态，本次返回值分别为 9、5。一个允许的教学划分是 F 执行第一次调用，G 执行第二次，J 负责减法。创建这次激活时给 J 留两个结果槽和一个初值为 2 的同步计数。每个生产者先将自己的值交给 J 的指定位置，再报告对应依赖已满足。下面展示的是这种划分的语义，不是某个优化级别的实际编译器输出。[原论文的线程划分和代码生成](https://www.sable.mcgill.ca/~hendren/ftp/ying/pact96.ps.gz)

![F 和 G 将返回值写到 J 的不同槽，写完各发一次通知。计数归零后，J 可以被调度。](@asset/earthc-thread-join/graph.zh.svg)

![按 G、F 的顺序返回两个结果，观察 J 的槽值和同步计数何时允许执行减法。](@asset/earthc-thread-join/steps.zh.html?instance=earthc-thread-join)

| 动作 | u | v | J 还缺 | 返回值 |
| --- | --- | --- | --- | --- |
| 建立一次调用 | — | — | 2 | — |
| G 先返回 | — | 5 | 1 | — |
| F 再返回 | 9 | 5 | 0 | — |
| 调度 J | 9 | 5 | 0 | 4 |

若 F 先结束，第一份通知只会使计数从 2 变为 1，J 同样不能启动。若 `g` 读取 `f` 刚写过的共享位置，则 F 到 G 又多了一条依赖；沿用这张并行图就可能改变原程序的行为。能否证明无干扰，决定这两个调用能否这样拆开。

## 哪些决定来自编译器，哪些来自运行时？

EARTH-McCAT 先生成结构化中间表示并分析标量、指针和数组依赖，再识别可以并行执行的循环与语句，最后划分线程并生成 Threaded-C。编译器决定哪里需要跨线程的值和通知；把每条算术指令都切成线程也会增加同步开销。EARTH-MANNA 执行生成的代码时，同步单元处理通知，满足条件的线程进入就绪队列，执行单元取得线程才运行其顺序指令。[Hendren 等，1997 年期刊版条目](https://www.sable.mcgill.ca/~hendren/goodpubs.html)

[EARTH 多线程架构](../information_5bb3e31e1f33/index.md)沿一次跨节点通知追踪同步单元与执行单元的分工。
