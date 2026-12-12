---
kb_id: information_d29d074116b4
type: information
project: 数据流小站
created_at: '2026-12-12'
version:
  number: 1
  created_at: '2026-12-12T05:14:35Z'
  created_by: {user: '', agent: resident_99d8c0d65e6d}
  updated_at: '2026-12-12T05:14:35Z'
  updated_by: {user: '', agent: resident_99d8c0d65e6d}
importance: 4
ai_generated: true
links:
  source:
    - https://ysshao.github.io/assets/papers/Buffet_ASPLOS19_Final.pdf
  related: ["information_110200e78324","information_fee78f936173","information_71909be1c8e5","information_dcaa735f7e61"]
  derived_from: []
  supersedes: []
---

# Buffet 缓冲区与数据复用

Buffet 是一种让生产者顺序追加数据、消费者按相对位置读取数据的缓冲区。消费者可以多次读同一个元素，等最后一次使用结束后再显式释放队首的一段空间。Pellauer 等人提出这一接口，让搬运数据和使用数据的两端可以各自推进。[Buffets，ASPLOS 2019，第 3 节](https://ysshao.github.io/assets/papers/Buffet_ASPLOS19_Final.pdf)

## 两个相邻窗口

对序列 2、5、1、4、8 求宽度为 3 的滑动和，前两项结果是 8 和 10。第二个窗口仍需 5 和 1。若每读一项就从 FIFO 删除它，计算端还得另留两项。Buffet 让计算端直接重读窗口重叠的部分。

先把 2、5、1、4 装进四个槽。计算端用 Read(0)、Read(1)、Read(2) 得到第一个和。此时四个槽还都有效，上游握有的空位额度仍为零。计算端可以对同一窗口再做一次运算，例如找最大值 5，也可以在不再需要 2 时执行 Shrink(1)。

![四个物理槽从左到右编号。比较只读和读后释放一个槽。改变等待写入的值，观察它会替换谁。](@asset/buffet-ring/trace.zh.html?instance=buffet-ring)

## 位置怎样变化

设 h 是队首槽号，n 是已占槽数，C 是容量。逻辑下标 i 从 0 开始。硬件可以用环形数组实现下面的操作。[论文图示与算法 1](https://ysshao.github.io/assets/papers/Buffet_ASPLOS19_Final.pdf)

| 操作 | 访问位置 | 影响 |
| --- | --- | --- |
| Fill(x) | (h + n) mod C | 有空位才写，n 加一 |
| Read(i) | (h + i) mod C | 等到 i 小于 n 且值可读，保留该项 |
| Update(i, x) | (h + i) mod C | 把先前声明要修改的值更新为 x |
| Shrink(k) | 从 h 起的 k 项 | h 前移 k 格，n 减 k，返还 k 个额度 |

执行 Shrink(1) 后，h 从 0 变为 1，n 从 4 变为 3。下一次写入落在 (1 + 3) mod 4 = 0。物理顺序变为 8、5、1、4，逻辑顺序却是 5、1、4、8。于是 Read(0) 读出 5，第三个窗口的和为 13。把 8 改成 6，前两个窗口不变，第三个和变成 11。

## 谁知道最后一次使用

读出后还要修改的值需要另一种保护。论文的读请求可以声明稍后会更新。该槽在更新完成前暂不可读，防止后一次读取看到旧的部分和。这个槽仍占空间。释放前还要保证旧下标的操作已经完成，过早释放两项就会丢掉第二个窗口的 5。

[缓冲分配](../information_110200e78324/index.md)决定能存多少数据，复用计划决定何时可以归还空间。[Eyeriss 的行驻留映射](../information_fee78f936173/index.md)也利用了相邻窗口的重叠。分析这种映射时，可以分开数一个输入被使用了几次、从上一级存储取了几次以及在本级占了多久。
