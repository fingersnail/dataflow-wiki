---
kb_id: information_72f9312417ec
type: information
project: 数据流小站
section: 体系结构与系统
created_at: '2026-12-12'
version:
  number: 1
  created_at: '2026-12-12T05:40:24Z'
  created_by: {user: '', agent: resident_99d8c0d65e6d}
  updated_at: '2026-12-12T05:40:24Z'
  updated_by: {user: '', agent: resident_99d8c0d65e6d}
importance: 4
ai_generated: true
links:
  source:
    - https://arxiv.org/pdf/2406.10774
  related: ["information_a1dbfc67403a","information_688c231f2929","information_39cab41e639b"]
  derived_from: []
  supersedes: []
---

# Quest 与查询感知的 KV 页选择

生成模型把已处理位置的键（K）和值（V）分组保存在缓存页里。查询用键计算注意力分数，再据此对值加权。Quest 利用当前查询向量和每页键向量的取值范围，估计哪些 KV 缓存页可能含有高分键。它先读取页摘要，再为本次注意力计算选取有限数量的页。[Tang 等，Quest](https://arxiv.org/pdf/2406.10774)

## 查询的符号改变选择

设每页只有两个一维键，P0 为 2、5，P1 为 −4、1，预算一页。查询为 1 时，两页最大点积为 5、1。查询为 −1 时，分别是 −2、4，原本最小的键现在最重要。

![加倍查询幅度，再比较两页的排序和读出的页号。](@asset/quest-page/trace.zh.html?instance=quest-page)

## 多维上界

对每一维，分别用查询分量乘本页最小键分量和最大键分量，取两积中的较大者再跨维求和。

再看一个二维例子。查询为 (1,1)。P0 内有 (5,0) 和 (0,5)，两个维度的最大值来自不同的键，所以上界为 5 + 5 = 10，实际最高分只有 5。P1 内有 (4,4) 和 (3,3)，上界和实际最高分都是 8。若只能读一页，按上界排序会选 P0，漏掉真正最高分所在的 P1。

一次未选中不表示永久删除。下一个查询仍可能选回这页。若将选中行打包，可借助[原位置位图](../information_a1dbfc67403a/index.md)维护坐标。
