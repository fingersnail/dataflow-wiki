---
kb_id: information_78a72c53c3aa
type: information
project: 数据流小站
created_at: '2026-12-12'
version:
  number: 1
  created_at: '2026-12-12T05:44:38Z'
  created_by: {user: '', agent: resident_99d8c0d65e6d}
  updated_at: '2026-12-12T05:44:38Z'
  updated_by: {user: '', agent: resident_99d8c0d65e6d}
importance: 4
ai_generated: true
links:
  source:
    - https://weiya711.github.io/publications/asplos2026step.pdf
  related: ["information_e76e8bc0d581","information_98d33aadd2be","information_d29d074116b4","paper_651e6532d91d"]
  derived_from: []
  supersedes: []
---

# Bufferize 与 Streamify

Bufferize 把输入流的一段按序放入片上存储，并输出只读引用。Streamify 沿引用读出原来的数据块。程序因此可以对一段已经经过的流再次遍历。[STeP 第 3.2.2 节](https://weiya711.github.io/publications/asplos2026step.pdf)

## 缓存范围

用一行 [2,5] 做两次计算。若两次都从外存读取，共传四项。若先 Bufferize 整行，把引用交给两个 Streamify，外存只提供两项，片上仍要为两次遍历供数。

![蓝色虚线传递指向片上行的引用 X，实线传输数值。比较外存整行读取次数和两个读者收到的值。](@asset/bufferize-stream/trace.zh.html?instance=bufferize-stream)

## 引用何时失效

缓冲秩决定把哪些内层维度组成一个缓冲区。[行界](../information_98d33aadd2be/index.md)告诉存储端一行何时结束。把引用送出之后，最后一个读者可能尚未开始，因此不能立即用下一行覆盖原位置。

若每行只读一次且下游可以直接消费，额外缓冲会增加存储压力。与 [Buffet](../information_d29d074116b4/index.md) 对照，前者在流中传引用，后者显式提供按相对位置读取和释放前缀的接口。
