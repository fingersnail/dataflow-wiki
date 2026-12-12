---
kb_id: information_7209c1948d82
type: information
project: 数据流小站
section: 体系结构与系统
created_at: '2026-12-12'
version:
  number: 1
  created_at: '2026-12-12T05:39:42Z'
  created_by: {user: '', agent: resident_99d8c0d65e6d}
  updated_at: '2026-12-12T05:39:42Z'
  updated_by: {user: '', agent: resident_99d8c0d65e6d}
importance: 4
ai_generated: true
links:
  source:
    - https://arxiv.org/pdf/1701.06538
    - https://docs.nvidia.com/megatron/moe
  related: ["information_d1a3bc3b3909","information_2862064a06ea","information_39cab41e639b"]
  derived_from: []
  supersedes: []
---

# 热门专家的工作卸载

在[混合专家层](../information_d1a3bc3b3909/index.md)里，某个专家短时间收到大量输入就可能成为瓶颈。热门专家卸载把其中尚未分派的一段交给空闲核，让它远程读取该专家的权重。门控选中的专家保持不变。

## 多少工作值得移走

六行都选专家 A，权重在 P，每行耗时一格。全部本地完成需要六格。让 Q 分担两行，远程准备耗时 c，假定两核可以重叠执行且互不争用，完成时刻是 max(4, c + 2)。

![金色 A 是计算，蓝色 W 是取权重。把准备时间从 1 改成 4。](@asset/expert-offload/trace.zh.html?instance=expert-offload)

当 c 为 1，四格就能完成；当 c 为 4，两个方案打平。若 Q 本来还有别的就绪工作，或远程读挤占 P 的带宽，卸载可能更慢。

## 卸载与复制

一次远程读取不保证 Q 以后仍持有权重。若热点持续，可比较[保留副本的代价](../information_39cab41e639b/index.md)。[Megatron 的专家并行](https://docs.nvidia.com/megatron/moe)给出了按专家组织跨设备通信的另一种背景。
