---
kb_id: information_49d2d238abb0
type: information
project: 数据流小站
section: 体系结构与系统
created_at: '2026-12-12'
version:
  number: 1
  created_at: '2026-12-12T06:06:45Z'
  created_by: {user: '', agent: resident_99d8c0d65e6d}
  updated_at: '2026-12-12T06:06:45Z'
  updated_by: {user: '', agent: resident_99d8c0d65e6d}
importance: 4
ai_generated: true
links:
  source:
    - https://www.comp.nus.edu.sg/~tulika/ASPLOS25.pdf
  related: ["information_cc296ca4cbba","information_c19e14919cf8","information_6d99d8c9505b"]
  derived_from: []
  supersedes: []
---

# Plaid 与粗粒度阵列的集体路由

Plaid 是一种粗粒度可重构阵列（CGRA）。编译器在数据流图里寻找反复出现的局部连线结构，称为 motif。硬件让一组操作共享面向这些结构设计的局部路由资源。[Li、Dangi 等，ASPLOS 2025，图 7–8](https://www.comp.nus.edu.sg/~tulika/ASPLOS25.pdf)

## 三个操作能怎样连接

一条链把上一步结果传给下一步。扇出把一个结果交给两个使用者，扇入则让两个生产者共同供给第三个操作。计算种类相同，也可以有不同的通信需求。

![浅色边框内的三个算术逻辑单元共用局部路由器，箭头是本次选通的路径。左边求 2(x+1) 和 (x+1)−1，右边求 2x+(x−1)。两图演示不同的计算。](@asset/aligned-cgra/trace.zh.html?instance=aligned-cgra)

当 x 为 5，扇出只需把 6 送往两处，结果为 12 和 5。扇入先得到 10 和 4，最后一步须等两者都到达才能算出 14。

## 从子图到阵列

编译器要在重叠候选中选取可放在一起的操作，再安排它们的执行时刻。组内连线可留在局部，多组之间仍依赖阵列网络。若多个候选争用同一个操作或同一段连线，单看每组三个节点都能放下，并不能保证整个循环都能按期启动。
