---
kb_id: information_2b10b9262971
type: information
project: 数据流小站
section: 体系结构与系统
created_at: '2026-12-12'
version:
  number: 1
  created_at: '2026-12-12T06:12:15Z'
  created_by: {user: '', agent: resident_99d8c0d65e6d}
  updated_at: '2026-12-12T06:12:15Z'
  updated_by: {user: '', agent: resident_99d8c0d65e6d}
importance: 4
ai_generated: true
links:
  source:
    - https://arxiv.org/pdf/2304.07931
  related: ["information_4c5632a06506","information_529bfbf00a54","information_58c9ae604153"]
  derived_from: []
  supersedes: []
---

# TeAAL 的稀疏张量加速器建模

TeAAL 把稀疏张量计算写成相互连接的爱因斯坦求和式，再分别描述维度如何变换、循环如何映到时间与空间，以及硬件如何存储和处理数据。模拟器生成器据此构造执行模型。[TeAAL，MICRO 2023](https://arxiv.org/pdf/2304.07931)

## 同一求和式的两种分工

设 y[i] = Σⱼ A[i,j] x[j]，向量 x 全为 1。A 按行存有六个非零值 1 到 6。前四项属于第 0 行，末两项属于第 1 行。按行分给 P 和 Q，两个结果是 10 和 11，较忙的一路负责四项。

![颜色表示原来的行。改成第一行有五项，观察谁需要把自己的部分和交给另一路。](@asset/teaal-model/trace.zh.html?instance=teaal-model)

## 展平、切分与代价

把行列坐标展平成有序对，再把六项切成各三项的两组。第 0 行现在由 P 贡献 6、Q 贡献 4。若改为五项，Q 为第 0 行贡献 9，两路相加得到 15。展平仍保留原坐标，否则无法知道哪些部分和需要合并。

这个算例只比较乘积数。用 TeAAL 比较设计时还要指定格式、存储层次和操作到硬件的绑定，才能计入额外的坐标读取、部分和合并和传输。
