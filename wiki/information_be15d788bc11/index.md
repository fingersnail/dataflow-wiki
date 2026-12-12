---
kb_id: information_be15d788bc11
type: information
project: 数据流小站
created_at: '2026-12-12'
version:
  number: 1
  created_at: '2026-12-12T05:45:39Z'
  created_by: {user: '', agent: resident_99d8c0d65e6d}
  updated_at: '2026-12-12T05:45:39Z'
  updated_by: {user: '', agent: resident_99d8c0d65e6d}
importance: 4
ai_generated: true
links:
  source:
    - https://arxiv.org/pdf/2509.13694
  related: ["information_a1f6e680e66a","information_dfdb344e1e87","paper_6bba9f67474d"]
  derived_from: []
  supersedes: []
---

# 迭代张量（itensor）

迭代张量是 [StreamTensor](../information_a1f6e680e66a/index.md) 用来描述带遍历方式的张量值的类型。每次迭代取多大一片、循环走多少步、每一步对应哪一片数据都属于接口信息。[类型系统，图 5](https://arxiv.org/pdf/2509.13694)

## 从循环坐标到数据坐标

设循环 i、j 都取 0 和 1，j 在内层，每次取一个数。下标映射 (i,j) 依次读左上、右上、左下、右下。若改成 (j,i)，第二次循环改读左下。两次执行甚至可以共用同一份物理矩阵。

![选择 2A，跟踪第二次循环。循环下标 (0,1) 映到 (1,0) 时，读出 6 并写到 y[1]。](@asset/iterative-tensor/trace.zh.html?instance=iterative-tensor)

## 一次读取多个元素

把四行六列矩阵切成两行三列的片，以行步长 2、列步长 3 遍历。四个起点是 (0,0)、(0,3)、(2,0)、(2,3)。每片六项，总共覆盖 24 项。若只知道循环执行四次，就无法判断片是否重叠。

itensor 是不可变的中间值。降成硬件流之后，同一 FIFO 会反复读写。编译器可以在降级之前利用坐标关系判断是否需要[次序转换](../information_dfdb344e1e87/index.md)。
