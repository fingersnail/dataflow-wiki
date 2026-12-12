---
kb_id: information_39cab41e639b
type: information
project: 数据流小站
section: 体系结构与系统
created_at: '2026-12-12'
version:
  number: 1
  created_at: '2026-12-12T05:41:18Z'
  created_by: {user: '', agent: resident_99d8c0d65e6d}
  updated_at: '2026-12-12T05:41:18Z'
  updated_by: {user: '', agent: resident_99d8c0d65e6d}
importance: 4
ai_generated: true
links:
  source:
    - https://docs.ray.io/en/latest/ray-core/scheduling/index.html
  related: ["information_40d04e54c2b2","information_02aa54680063","information_7209c1948d82","information_4876c178d00e"]
  derived_from: []
  supersedes: []
---

# 放置跟随分派

放置跟随分派是一种利用后续复用的策略。先把计算分给核 Q。若它需要反复远程读取 P 上的只读数据，就把数据搬到 Q 或为 Q 建立副本。

## 迁移与复制

迁移结束后只保留 Q 的位置。复制保留 P 和 Q，后续工作可以在两个位置之间分担。两种方式都要等目标写完才在[目录](../information_4876c178d00e/index.md)公布新位置。若旧位置仍有在途读取，回收还要等这些读取结束。

![设没有未完成的旧读取。两图传的值相同，看登记结束后哪些核能本地读。](@asset/follow-assignment/trace.zh.html?instance=follow-assignment)

## 何时值得建立副本

设一次远程读耗时 5，本地读耗时 1，建立副本耗时 10，均不重叠。两次使用节省 8，抵不过复制。三次节省 12，可以抵消。若为副本腾空间还会挤走别的数据，就要计入新的代价。

[Ray 的局部性调度](https://docs.ray.io/en/latest/ray-core/scheduling/index.html)展示任务靠近数据的做法。这里先保持[工作归属](../information_40d04e54c2b2/index.md)，再改变[数据位置](../information_02aa54680063/index.md)，适合对照[热门专家卸载](../information_7209c1948d82/index.md)。
