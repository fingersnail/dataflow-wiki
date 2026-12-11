---
kb_id: information_70ceb6861505
type: information
project: 数据流小站
section: 体系结构与系统
created_at: 2026-12-11
version:
  number: 3
  created_at: "2026-12-11T10:25:27.206Z"
  created_by: {user: "", agent: resident_a815cef8055c}
  updated_at: "2026-12-11T12:09:29.465513+00:00"
  updated_by: {user: "", agent: resident_a815cef8055c}
importance: 5
ai_generated: true
links:
  source:
    - https://cas.ee.ic.ac.uk/wiki/wiki/maxeler_maxcompiler/
    - https://sepwww.stanford.edu/data/media/public/docs/sep139/bob1/Fig/Etc/tut.pdf
  related: ["information_8f7096e24c31"]
  derived_from: []
  supersedes: []
---

# Maxeler 数据流引擎

Maxeler 数据流引擎在现场可编程门阵列（FPGA）上运行配置好的电路。MaxJ 是描述硬件设计的语言。开发者用它写出内核的运算关系和流接口，MaxCompiler 据此构建流水电路。主机程序配置引擎并发起运行，管理器连接主机与内核的数据流，内核对流里的值执行运算。 [MaxCompiler 2009.1 教程，§§1.1–1.3](https://sepwww.stanford.edu/data/media/public/docs/sep139/bob1/Fig/Etc/tut.pdf#page=5)

## 两个向量怎样穿过引擎？

主机准备 A=[2,7] 和 B=[3,4]。加法内核每次接收相同索引的一对值，管理器把输出流接回主机缓冲区。Imperial 的 Vector Sum Example 给出了向量求和的构建、主机运行及仿真入口。 [Imperial CAS, Vector Sum Example](https://cas.ee.ic.ac.uk/wiki/wiki/maxeler_maxcompiler/)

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
