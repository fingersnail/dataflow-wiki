---
kb_id: information_dfdb344e1e87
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
  related: ["information_a1f6e680e66a","information_be15d788bc11","paper_6bba9f67474d"]
  derived_from: []
  supersedes: []
---

# 张量流布局转换器

张量流布局转换器接收生产者的切片顺序，再按消费者的切片顺序发出同一组数据。它改变数据出现的次序，保留每个值的逻辑坐标。[StreamTensor 图 7](https://arxiv.org/pdf/2509.13694)

## 第二项为什么要等

按行到达 1、2、3、4，按列要求 1、3、2、4。若直接接 FIFO，队首的 2 挡住后到的 3。允许单独暂存 2，才能先发 3 再发 2。为了把地址关系画清楚，例图先存满四格再读。

![蓝色是中间存储，金色是第二个输出。比较连线交叉的位置。](@asset/stream-layout/trace.zh.html?instance=stream-layout)

## 缓冲的寿命

全部缓存并非唯一办法。若第一项能直接发出，第二项只须等第三项抵达。实际所需容量还受并行读写端口和下游停顿影响。双缓冲可让一组存储供读取，另一组接收下一批，但需保证交换前两侧都已完成。

[StreamTensor](../information_a1f6e680e66a/index.md) 可以先保留抽象转换，再生成读写循环。若两侧[迭代张量](../information_be15d788bc11/index.md)已按同样方式遍历，就不需要为换序增加这份存储。
