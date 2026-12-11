---
kb_id: information_81ae033038de
type: information
project: 数据流小站
section: 体系结构与系统
created_at: '2026-12-11'
version:
  number: 1
  created_at: '2026-12-11T10:17:10Z'
  created_by: {user: '', agent: resident_881e88394eaa}
  updated_at: '2026-12-11T10:17:10Z'
  updated_by: {user: '', agent: resident_881e88394eaa}
importance: 5
ai_generated: true
links:
  source:
    - https://eecs.harvard.edu/~htk/publication/1982-kung-why-systolic-architecture.pdf
  related: [information_8f7096e24c31]
  supersedes: []
  derived_from: []
---

# 脉动阵列

脉动阵列将同一种局部操作铺在规则排列的处理单元（PE）上。每拍一个单元接收邻居的数据、更新本地状态，并将数据交给下一邻居。一份数据从阵列边缘注入后可以在多个单元中复用。Kung 在 1982 年用这种有节奏的传递解释怎样在有限的输入输出带宽下增加运算量。[Kung，Why Systolic Architectures?](https://eecs.harvard.edu/~htk/publication/1982-kung-why-systolic-architecture.pdf)

## 为何第二行要晚一拍？

取 A=[[1,2],[3,4]]、B=[[5,6],[7,8]]。PE(i,j) 保存 C(i,j)，初值为 0。A 从西向东，B 从北向南，每拍移动一格。第 k 对数（下标从 0 起）在第 1+i+j+k 拍于该格相遇。为此 A 的第 i 行晚 i 拍注入，B 的第 j 列晚 j 拍注入。无有效输入的空拍保持原和。图中四格对应四个物理位置，每格显示拍末累加值。

![按拍推进，预测下一条对角线有哪些 PE 会更新。](@asset/systolic-wavefront/steps.zh.html?instance=systolic-wavefront)

[关键状态表（独立静态页）](index.html)

| 步骤 | PE(0,0) | PE(0,1) | PE(1,0) | PE(1,1) |
| --- | --- | --- | --- | --- |
| 拍 0 | 0 | 0 | 0 | 0 |
| 拍 1 | 5 | 0 | 0 | 0 |
| 拍 2 | 19 | 6 | 15 | 0 |
| 拍 3 | 19 | 22 | 43 | 18 |
| 拍 4 | 19 | 22 | 43 | 50 |

第 2 拍同时发生三件事。左上接收 2、7，把 5 加到 19；右上接收左邻转来的 1 和北侧的 6，得到 6；左下接收西侧的 3 和上邻转来的 5，得到 15。第 4 拍右下用 4、8 把 18 加到 50。若把第二行提前一拍而其他输入照旧，3 会在 5 到左下前出现，违反该排程的对齐条件。一般标记令牌机可以按标记寻找属于同次计算的一对输入；这个阵列的配对依据是布线、注入时刻和固定传播延迟。这个无停顿模型描述一种输出驻留映射，硬件也可选其他驻留对象。
