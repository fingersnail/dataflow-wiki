---
kb_id: information_9147be7884a3
type: information
project: 数据流小站
section: 体系结构与系统
created_at: '2026-12-11'
version:
  number: 1
  created_at: '2026-12-11T10:20:29Z'
  created_by: {user: '', agent: resident_881e88394eaa}
  updated_at: '2026-12-11T10:20:29Z'
  updated_by: {user: '', agent: resident_881e88394eaa}
importance: 5
ai_generated: true
links:
  source:
    - https://snap.stanford.edu/class/cs224w-readings/brandes01centrality.pdf
  related: [information_8f7096e24c31]
  supersedes: []
  derived_from: []
---

# 并行 BFS 与介数中心性

无权图上的广度优先搜索（BFS）按最短距离逐层扩展。计算介数中心性时，搜索要记录从一个源点到各点有几条最短路径，以及这些路径从哪些前驱进入。一个顶点只入队一次，却可能在同一层被多个前驱发现。漏掉第二个前驱，回传给第一个前驱的贡献就会偏大。[Brandes，单源依赖累加](https://snap.stanford.edu/class/cs224w-readings/brandes01centrality.pdf)

取有向边 s→a、s→b、a→t、b→t。当前前沿（frontier）依次为 {s}、{a,b}、{t}。记路径数为 σ，前驱集合为 P。从 a 初次发现 t 的线程设置距离 2，入队、累加 σ[a]=1、加入前驱 a。另一个线程从 b 看到距离也是 2，仍须累加 σ[b] 并加入 b。若两个线程都读到旧值 0 再各写 1，就会丢一次更新。

![推进两次抵达 t 的更新，观察为什么 t 只入队一次却有两个前驱。](@asset/bfs-diamond/steps.zh.html?instance=bfs-diamond)

[关键状态表（独立静态页）](index.html)

| 步骤 | 扩展层 | P[t] | σ[t] | δ[a], δ[b] |
| --- | --- | --- | --- | --- |
| 起点 | s | ∅ | 0 | 0, 0 |
| a 先到 | a,b | {a} | 1 | 0, 0 |
| b 再到 | a,b | {a,b} | 2 | 0, 0 |
| 逆序回传 | t → a,b | {a,b} | 2 | ½, ½ |

逆距离回传时，t 对每个前驱 v 的贡献为 σ[v]/σ[t]×(1+δ[t])，其中 δ 是已从更远顶点收到的依赖值。叶点 t 的 δ 为 0，所以 a、b 各得 1/2。重复选择其他源点后汇总各点的依赖，按有向或无向图约定归一化。

Gao 与 Dennis《Dataflow Model of Computation》§5.5（271–282 页）的 C64 算法 6 用同步状态缓冲（SSB）支持对与目标地址关联的细粒度锁操作。同一目标的距离检查、前驱和路径数更新需协调。成功持锁的线程区分首次访问和同层再次访问，竞争者须在相应分支重试。不同目标可以并行，高度数汇合点会有热点。书稿用 SSCA2 的遍历边数每秒（TEPS）口径：n=2^scale，所有 n 个源点的名义边数工作量为 nE(n)，除以总时间。图 5.20 比较 scale 8、9、10 的固定规模随线程数变化；scale 8 的最大度数 64，在 128 线程时难以保持扩展。小图中的四条边和半份贡献只演示一次单源搜索。
