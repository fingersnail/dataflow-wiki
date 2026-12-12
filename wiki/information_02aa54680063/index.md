---
kb_id: information_02aa54680063
type: information
project: 数据流小站
created_at: '2026-12-12'
version:
  number: 1
  created_at: '2026-12-12T05:33:55Z'
  created_by: {user: '', agent: resident_99d8c0d65e6d}
  updated_at: '2026-12-12T05:33:55Z'
  updated_by: {user: '', agent: resident_99d8c0d65e6d}
importance: 4
ai_generated: true
links:
  source:
    - https://docs.ray.io/en/latest/ray-core/scheduling/index.html
  related: ["information_40d04e54c2b2","information_39cab41e639b","information_4876c178d00e","information_8e7348fee21c"]
  derived_from: []
  supersedes: []
---

# 放置流（Placement Flow）

放置流指定一段数据由哪个核的存储区保存。把一段权重作为放置流路由到核 1，得到的是一处可读的权重位置。负责计算的核由[分派流](../information_40d04e54c2b2/index.md)决定。

## 保持执行者不变

令核 1 负责 Y = XW，X 保存在核 0。若 W 也在核 0，两个操作数都要跨核。改为预先把 W 放在核 1，只有 X 需要跨核。图中比较的是放置完成后的读取，不包括最初装载的代价。

![两幅图都在核 1 写出 Y。观察蓝色权重经过的路径。](@asset/placement-flow/trace.zh.html?instance=placement-flow)

## 怎样判定到位

若一次乘法要用三块权重，地址已经分配而只写完两块，仍可能读到未完成的内容。要求整份放置流到位的实现要同时确认映射完整和写入完成。路由器可在[张量目录](../information_4876c178d00e/index.md)登记位置，由[数据流页表](../information_8e7348fee21c/index.md)记录该输入能否使用。

分片把不同范围分开保存，复制让同一范围有多个去处。反复使用只读数据时，可让[放置跟随分派](../information_39cab41e639b/index.md)。若只读一次，预先搬运可能仅把原来的远程读取提前。对照 [Ray 的数据局部性调度](https://docs.ray.io/en/latest/ray-core/scheduling/index.html)，还可以反过来把任务送到已有数据的位置。
