---
kb_id: information_d05f39b18a0c
type: information
project: 数据流小站
section: 体系结构与系统
created_at: '2026-12-11'
version:
  number: 3
  created_at: '2026-12-11T10:19:48Z'
  created_by: {user: '', agent: resident_881e88394eaa}
  updated_at: '2026-12-11T12:16:58Z'
  updated_by: {user: '', agent: resident_881e88394eaa}
importance: 5
ai_generated: true
links:
  source:
    - https://ocw.mit.edu/courses/6-006-introduction-to-algorithms-fall-2011/resources/lecture-21-dp-iii-parenthesization-edit-distance-knapsack/
    - https://www.cecs.uci.edu/~papers/ipdps06/pdfs/103-POHLL-paper-1.pdf
  related: [information_8f7096e24c31]
  supersedes: []
  derived_from: []
---

# 非串行多元动态规划

区间动态规划把长区间拆成两个短区间，再从多个拆法中选择代价最小的一项。一次候选计算用到两个子问题，所以称为多元；子问题可以跨越多个已计算层，所以称为非串行。不同起点、相同长度的区间可以并行，前提是所需短区间的值已经可读。[Tan 等，局部性分析](https://www.cecs.uci.edu/~papers/ipdps06/pdfs/103-POHLL-paper-1.pdf)

## 候选切分与最优子结构

m[i,j] 表示闭区间 [i,j] 的最优代价。切分点 k 是左子区间的末端，这次切分的两个子项是 [i,k] 与 [k+1,j]。对每个 i≤k<j，取候选 m[i,k]+m[k+1,j] 与当前最小值比较。初值 ∞ 表示还没有比较过任何候选。

## 跨列依赖与候选的就绪顺序

取对角项 m[0,0]=2、m[1,1]=5、m[2,2]=1。预计算 m[0,1]=2+5 和 m[1,2]=5+1 可以并行，这两个短区间在下标 1 处重叠。求目标格 m[0,2] 时，切在 0 要将 [0,0] 和 [1,2] 配对，切在 1 则要将 [0,1] 和 [2,2] 配对。按列存放，列 0、1 在远端，列 2 在本地。下图让本地 m[1,2] 晚一步就绪。

![远端的 2 和 7 已到，本地的 6 还没就绪。哪个切分可以先算？何时能确定目标格的最小值？](@asset/interval-dp/steps.zh.html?instance=interval-dp)

[关键状态表（独立静态页）](index.html)

| 阶段 | k=0 · [0,0] + [1,2] | k=1 · [0,1] + [2,2] | 目标 [0,2] 的比较进度 |
| --- | --- | --- | --- |
| 预计算短区间 | 未比较 | 未比较 | ∞ · 0/2 |
| 等本地输入 | 2 + ?，等 [1,2] | 7 + 1，可算 | ∞ · 0/2 |
| 计算 k=1 | 2 + ?，等 [1,2] | 7 + 1 = 8 | 暂取 8 · 1/2 |
| 计算 k=0，比较完毕 | 2 + 6 = 8 | 7 + 1 = 8 | 平局，最终值 8 · 2/2 |

两个候选都在本地计算。单算目标格，每个远端输入 (2、7) 只搬一次。每项 8 字节且忽略本地访问时，输入跨界 16 字节。若结果也须跨界写回，总量为 24 字节。这个抽象递推的两种括号化只对同一组叶值求和。真实矩阵链还要计入与尺寸及切分相关的乘法代价。大表按块调度可让搬入的值服务多个格，块大小也受本地容量与可并行块数限制。[Tan、Sun 与 Bu，§2 图 1 及 §3 的局部性分析](https://www.cecs.uci.edu/~papers/ipdps06/pdfs/103-POHLL-paper-1.pdf#page=2)

## 带合并代价的矩阵链

形状相容的矩阵相乘满足结合律。两种括号化在精确算术中产生相同矩阵，中间矩阵的形状却可能不同。按常规稠密算法，把 p×q 与 q×r 相乘需 pqr 次标量乘法。单个矩阵的代价为零。目标格枚举最后一次乘法的切分点，把两个子链的最优代价和这次乘法的代价相加。记录取到最小值的切分点，再递归读取子格，即可还原括号。仅存代价值足以求最小数值，还原顺序则需要这些切分点或重新比较。[MIT 6.006，第 21 讲](https://ocw.mit.edu/courses/6-006-introduction-to-algorithms-fall-2011/resources/lecture-21-dp-iii-parenthesization-edit-distance-knapsack/)

### 按长度铺开与按块复用

n 个矩阵给出 n(n+1)/2 个闭区间。长度 ℓ 的每格要试 ℓ−1 个切分，故总次数为各长度的 (n−ℓ+1)(ℓ−1) 之和，即 (n³−n)/6。n=4 时，长度 2、3、4 各做 3、4、3 次比较。短区间一旦定案就可以被多个父区间读取；按长度逐层设屏障容易实现，但会让某些已备齐输入的候选等待同层其他工作。按块存放并在本地复用子格可以少搬数据，块内外仍须满足相同依赖。最后一层只有一个目标格，仍可分配不同切分的候选，再归约最小值。

### 改变矩阵形状和子积的就绪时间

A 为 2×4，B 为 4×3，C 有 3 行。改变 C 的列数，再让 BC 暂缓交付。观察每条路径的乘法数、当前最小值与能否定案。

![改变矩阵形状和子积的就绪时间](@asset/interval-dp/lab.zh.html?instance=experiment)

| 列数 | BC 就绪 | (AB)C | A(BC) | 结论 |
| --- | --- | --- | --- | --- |
| 5 | ✓ | 54 | 100 | 最终 54 |
| 1 | ✓ | 30 | 20 | 最终 20 |
| 1 | — | 30 | … | 暂取 30 |
