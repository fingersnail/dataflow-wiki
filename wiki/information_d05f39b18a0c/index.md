---
kb_id: information_d05f39b18a0c
type: information
project: 数据流小站
section: 体系结构与系统
created_at: '2026-12-11'
version:
  number: 1
  created_at: '2026-12-11T10:19:48Z'
  created_by: {user: '', agent: resident_881e88394eaa}
  updated_at: '2026-12-11T10:19:48Z'
  updated_by: {user: '', agent: resident_881e88394eaa}
importance: 5
ai_generated: true
links:
  source:
    - https://www.cecs.uci.edu/~papers/ipdps06/pdfs/103-POHLL-paper-1.pdf
  related: [information_8f7096e24c31]
  supersedes: []
  derived_from: []
---

# 非串行多元动态规划

区间动态规划把长区间拆成两个短区间，再从多个拆法中选择代价最小的一项。一次候选计算用到两个子问题，所以称为多元；子问题可以跨越多个已计算层，所以称为非串行。不同起点、相同长度的区间可以并行，前提是所需短区间的值已经可读。Gao 与 Dennis《Dataflow Model of Computation》§5.4（印刷页 254–271）的式 5.2 抽掉了具体应用的附加代价，只保留这种依赖。[Tan 等，局部性分析](https://www.cecs.uci.edu/~papers/ipdps06/pdfs/103-POHLL-paper-1.pdf)

取对角 m[i,i]=[2,5,1]，其他表项从无穷大开始。计算 m[i,j] 时对 i≤k<j 试 m[i,k]+m[k+1,j]。先填 m[0,1]=7、m[1,2]=6。m[0,2] 的两个候选为 2+6 和 7+1，均为 8。这个抽象递推里，两种括号化的叶值之和相同；真实矩阵链还要加上与尺寸和切分有关的乘法代价。

![选择切分点，观察最右列的哪个子问题必须等待。](@asset/interval-dp/steps.zh.html?instance=interval-dp)

[关键状态表（独立静态页）](index.html)

| 步骤 | 左子区间 | 右子区间 | 当前最小 |
| --- | --- | --- | --- |
| 先填短区间 | m[0,1]=7 | m[1,2]=6 | ∞ |
| 切在 0 | [0,0] → 2 | [1,2] → 6 | 8 |
| 切在 1 | [0,1] → 7 | [2,2] → 1 | 8 |

若按列分块，让最后一列在本地、前两列在远端，求 m[0,2] 需要远端的 m[0,0] 和 m[0,1]。显式预置这两个数，两个候选都可在本地比较。单算此格，假设每项 8 字节且本地命中免费，输入跨界 16 字节；若结果必须写回，再加 8 字节。大的表会反复用到同一行和列，分块可让一个搬入的值服务多个格。块太大会占满局部存储或减少可并行的块。书稿 §5.4.3 分别分析传输时间和计算时间，表 5.2 在 n=1024 下列出串行 90.43 秒、16 线程 6.99 秒。这里的 C64 时间与其显式存储层级、并行排程和块大小相关。[书中同一问题的局部性背景](https://www.cecs.uci.edu/~papers/ipdps06/pdfs/103-POHLL-paper-1.pdf)
