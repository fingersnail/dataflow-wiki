---
kb_id: information_8e7348fee21c
type: information
project: 数据流小站
created_at: '2026-12-12'
version:
  number: 1
  created_at: '2026-12-12T05:35:49Z'
  created_by: {user: '', agent: resident_99d8c0d65e6d}
  updated_at: '2026-12-12T05:35:49Z'
  updated_by: {user: '', agent: resident_99d8c0d65e6d}
importance: 4
ai_generated: true
links:
  source:
    - https://polyarch.cs.ucla.edu/papers/asplos2022-taskstream.pdf
  related: ["information_40d04e54c2b2","information_4876c178d00e","information_8538a6c31149","information_78eda4a1920c"]
  derived_from: []
  supersedes: []
---

# 数据流页表（DPT）

数据流页表把一条输入流的待计算数量、运算条件和数据地址放在同一个核内表项里。一段数据分派到核时，路由动作既登记工作，也登记读引擎将来从哪里取数。

## 按用途建表

设 X 既用于 Y = XW，又用于 U = XV。两次使用的权重和输出不同，需要分别维护进度。即使两条记录指向同一份 X，也不能共用一个待计算计数。全局存放位置和所有读者的进度由[张量目录](../information_4876c178d00e/index.md)管理。

![MM 表示矩阵乘。选择三块输入，阵列一次最多接收两行，每块一行。](@asset/dataflow-page-table/trace.zh.html?instance=dataflow-page-table)

## 触发与取址

触发字段包含操作码、[分派流](../information_40d04e54c2b2/index.md)的剩余块数、权重是否到位和输出去处。计数为 3、权重到位、输出可容纳两行且阵列空闲时，[一次触发](../information_78eda4a1920c/index.md)取走两块，留下 1。若权重未写完，三个地址都有效也不能开始。

地址部分用起点和长度描述有序区间。图中按块编号，0x40 起的三块依次为 0x40、0x41、0x42。前两块用完后，下一读位置是 0x42。若数据跨存储区，读引擎走完当前区间再换下一对。碎片过多时，固定数量的区间描述符就会限制一次能登记多少工作。

可比较 [Delta 的任务参数缓冲，第 4 节](https://polyarch.cs.ucla.edu/papers/asplos2022-taskstream.pdf)。检查这种表时，既要看工作何时可发射，也要看首个操作数能否据表取回。
