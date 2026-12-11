---
kb_id: information_9147be7884a3
type: information
project: 数据流小站
section: 体系结构与系统
created_at: '2026-12-11'
version:
  number: 2
  created_at: '2026-12-11T10:20:29Z'
  created_by: {user: '', agent: resident_881e88394eaa}
  updated_at: '2026-12-11T11:27:40Z'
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

顶点 v 的介数中心性衡量它在多少最短路径上充当中间点。对每对可达端点，求经过 v 的最短路径数占该对全部最短路径数的比例，再把各对的比例相加。只计内部顶点，两个端点自身的份额均为零。无权图上的广度优先搜索（BFS）按最短距离逐层扩展，每个顶点首次被发现时入队。同一层的另一个前驱仍可能带来等长路径，搜索也要记下它。

从源点 s 搜索有向菱形 s→a→t、s→b→t。d 是距 s 的最短距离（−1 表示尚未发现），P 是最短路径前驱集合，σ 是从 s 出发的最短路径条数。δ 是当前源 s 的依赖值，在逆序回传时累加。s 扩展完后，当前前沿为 {a,b}，下一层队列为空。线程 A 检查 a→t，线程 B 检查 b→t。

![B 等待 t 的锁时，哪些读数保持不变？B 获得锁后，为什么路径数增加而队列里仍只有一个 t？](@asset/bfs-diamond/steps.zh.html?instance=bfs-diamond)

[关键状态表（独立静态页）](index.html)

| 阶段 | t 的锁与更新者 | d[t] | 下一层队列 | P[t] | σ[t] | δ[a], δ[b] |
| --- | --- | --- | --- | --- | --- | --- |
| s 已扩展 | 空闲 | −1 | [] | ∅ | 0 | 0, 0 |
| A 首次发现 t | A 持锁更新 | 2 | [t] | {a} | 1 | 0, 0 |
| B 重试 | A 持锁，B 等待 | 2 | [t] | {a} | 1 | 0, 0 |
| B 补记前驱 | A 已释放，B 持锁更新 | 2 | [t] | {a,b} | 2 | 0, 0 |
| 逆序回传 | 锁已释放 | 2 | [] | {a,b} | 2 | ½, ½ |

按距离从远到近处理时，t 给每个前驱 v 增加的依赖值为 σ[v]/σ[t] × (1+δ[t])。t 是叶点，δ[t]=0，σ[t]=2，a 与 b 的路径数各为 1。端点对 (s,t) 给 a、b 各贡献 ½，给 s 和 t 各贡献 0。每轮以 s 为源，只把非源顶点 v 的 δ[v] 加到 v 的介数。遍历所有源点就枚举了有序端点对。无向图的每对端点被正反各算一次，因此总和除以二。若要把分数按图规模归一化，再另行缩放。 [Brandes，算法 1](https://snap.stanford.edu/class/cs224w-readings/brandes01centrality.pdf#page=10)

Gao 与 Dennis《Dataflow Model of Computation》§5.5 算法 6 在 IBM Cyclops64（C64）上用同步状态缓冲（SSB）获取与 d[t] 地址关联的锁。持锁线程判断是否首次发现 t，再按距离条件更新计数与前驱。从同层汇入 t 的另一线程若未取得锁且仍需更新，就重试。这把锁协调同一目标的距离判断、首次入队与路径记录。不同目标可并行，许多边汇入同一目标时则会竞争同一把锁。

SSCA2 是图计算基准。书稿以每秒遍历边数衡量多源程序，TEPS(n)=nE(n)/T(n)，其中 n=2^scale 是顶点数，E(n) 是该规模的边数，T(n) 是所计程序的总运行时间。分子计入全部 n 个源点的名义遍历工作量。图 5.20 分别固定 scale 为 8、9、10，改变线程数。scale 8 的最大度数为 64，在 128 线程时扩展受限。上面的四边菱形只跟踪一个源点的状态和贡献。
