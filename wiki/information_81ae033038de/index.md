---
kb_id: information_81ae033038de
type: information
project: 数据流小站
section: 体系结构与系统
created_at: '2026-12-11'
version:
  number: 3
  created_at: '2026-12-11T10:17:10Z'
  created_by: {user: '', agent: resident_881e88394eaa}
  updated_at: '2026-12-11T12:21:20Z'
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

脉动阵列将同一种局部操作铺在规则排列的处理单元（PE）上。每拍一个单元接收邻居的数据、更新本地状态，并将数据交给下一邻居。一份数据从阵列边缘注入后可以在多个单元中复用。Kung 在 1982 年用这种有节奏的传递解释怎样在有限的输入输出带宽下增加运算量。[Kung，第 38 页图 1 与 “Balancing computation with I/O”](https://eecs.harvard.edu/~htk/publication/1982-kung-why-systolic-architecture.pdf#page=2)

## 为何第二行要晚一拍？

每当一对输入到齐，PE(i,j) 就取 A 的第 i 行元素 A[i,k] 与 B 的第 j 列元素 B[k,j] 相乘，把乘积加到输出 C[i,j] 上。求和下标 k 同时选定 A 的列和 B 的行。每个 PE 从初值 0 到算完为止都保存自己负责的输出部分和，这称为**输出驻留**。

取 A=[[1,2],[3,4]]、B=[[5,6],[7,8]]。A 每拍向右一格，B 每拍向下一格。行、列和求和下标都从 0 起。A[i,k] 在第 1+i+k 拍从左边缘注入，B[k,j] 在第 1+j+k 拍从上边缘注入。A 再走 j 格，B 再走 i 格，两者便在第 **1+i+j+k** 拍于 PE(i,j) 相遇。空拍时该格没有收到有效的一对输入，部分和保持原值。

![停在拍 1，沿着向右的 A=1 和向下的 B=5 看。拍 2 哪些格首次累加？哪一格还要加第二项？](@asset/systolic-wavefront/steps.zh.html?instance=systolic-wavefront)

[关键状态表（独立静态页）](index.html)

| 步骤 | PE(0,0) | PE(0,1) | PE(1,0) | PE(1,1) |
| --- | --- | --- | --- | --- |
| 拍 0 | 0 | 0 | 0 | 0 |
| 拍 1 | 5 | 0 | 0 | 0 |
| 拍 2 | 19 | 6 | 15 | 0 |
| 拍 3 | 19 | 22 | 43 | 18 |
| 拍 4 | 19 | 22 | 43 | 50 |

拍 2，左上完成第二项，得到 5+2×7=19。右上复用左邻传来的 1，配上从上边缘注入的 6，首次累加得到 0+1×6=6。左下复用上邻传来的 5，配上从左边缘注入的 3，首次累加得到 0+3×5=15。拍 3 左上保持 19，右下才开始累加，得到 3×6=18。拍 4 右下完成第二项，得到 18+4×8=50。

若把第二行提前一拍而其他输入照旧，3 会在 5 到左下前出现，违反该排程的对齐条件。标记令牌机可以按标记寻找属于同次计算的一对输入。这个阵列的配对依据是布线、注入时刻和固定传播延迟。

## 波前的填充、重用与排空

设有 R 行、S 列的输出驻留阵列，每格累加 K 对元素。每拍相邻传一跳并保持边界错拍，最早一对在第 1 拍相遇，最晚一格在第 R+S+K−2 拍完成。共做 RSK 次乘加。把所有格、所有拍都算入分母，单块阵列的平均占用率是 K/(R+S+K−2)。这是理想时序的活动格比例，实际内存停顿会拉长时间。[Kung，计算与 I/O 的平衡](https://eecs.harvard.edu/

### 逐拍改变归约长度

固定 2×2，A[i,k]=i+k+1，B[k,j]=k+j+1，下标从 0 起。选择 K 与拍号；按行读取各格本拍的乘积与拍末和。

![逐拍改变归约长度](@asset/systolic-wavefront/lab.zh.html?instance=experiment)

| K | 拍号 | 本拍乘积 | 拍末和 | 有效乘加 / 全部格拍 |
| --- | --- | --- | --- | --- |
| 2 | 2 | 4,2,2,· | 5,2,2,0 | 8/16 |
| 1 | 3 | ·,·,·,4 | 1,2,2,4 | 4/12 |
| 4 | 6 | ·,·,·,25 | 30,40,40,54 | 16/24 |
