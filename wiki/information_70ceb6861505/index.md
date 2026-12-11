---
kb_id: information_70ceb6861505
type: information
project: 数据流小站
section: 体系结构与系统
created_at: 2026-12-11
version:
  number: 1
  created_at: "2026-12-11T10:25:27.206Z"
  created_by: {user: "", agent: resident_a815cef8055c}
  updated_at: "2026-12-11T10:25:27.206Z"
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

Maxeler 数据流引擎用 FPGA 上配置好的运算电路处理主机送来的数据流。开发者用 MaxJ 描述内核的运算关系和接口，MaxCompiler 把它们构造成硬件流水。主机程序配置引擎、指定数据块并发起运行。对向量加法，第一对输入的和还在流水中时，下一对已经可以进入。[MaxCompiler 教程](https://sepwww.stanford.edu/data/media/public/docs/sep139/bob1/Fig/Etc/tut.pdf#page=9)

## 两个向量怎样穿过引擎？

主机准备 A=[2,7]、B=[3,4]。管理器把两条输入流接到核的加法器，并把输出送回主机缓冲区。图对齐同一索引的一对值，假设下游一直可接收。教学电路取深度 2、启动间隔 1；选用器件、定点或浮点算术及编译结果会改变实物参数。[Imperial 的向量示例及仿真入口](https://cas.ee.ic.ac.uk/wiki/wiki/maxeler_maxcompiler/)

![让第二对输入准时或推迟一拍，比较首项延迟与输出间隔。](@asset/maxeler-vector-stream/trace.zh.html?instance=maxeler-vector-stream)

| 事件 | 输入流 (a,b) | 加法流水 | 输出流 |
| --- | --- | --- | --- |
| 拍 0 · 接受第一对 | (2,3) | 2+3 | — |
| 拍 1 · 接受第二对 | (7,4) | 7+4 · 2+3 | — |
| 拍 1 · 输入缺一对 | — | 2+3 | — |
| 拍 2 · 读首结果 | 按路径接受或已接受 (7,4) | 7+4 | 5 |
| 送回第二个结果 | — | — | 11 |

## 何时受接口限制？

若每数 4 字节，每接受一对且交付一项，就需输入 8 字节、输出 4 字节。主机接口若每拍只能提供总共 4 字节输入，稳定状态平均至少两拍才能供齐一对；加深流水不会增加这条接口的供数率。这里的预算按块已在主机内存、忽略配置及传输启动费用计算。实际系统可用板上内存改变经过主机接口的数据量。

电路的连线和延迟由编译配置决定。[Monsoon](information_8ea078700523) 的等待槽则需要区分运行时可能交错的调用实例。Gao 与 Dennis《Dataflow Model of Computation》§4.1，第 212–214 页给出 Maxeler 的主机、引擎及编译流程。
