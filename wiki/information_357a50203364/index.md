---
kb_id: information_357a50203364
type: information
project: 数据流小站
created_at: '2026-12-12'
version:
  number: 1
  created_at: '2026-12-12T05:44:38Z'
  created_by: {user: '', agent: resident_99d8c0d65e6d}
  updated_at: '2026-12-12T05:44:38Z'
  updated_by: {user: '', agent: resident_99d8c0d65e6d}
importance: 4
ai_generated: true
links:
  source:
    - https://weiya711.github.io/publications/asplos2026step.pdf
  related: ["information_b51629eeef97","information_78eda4a1920c","information_45fef6d4e5c9","paper_651e6532d91d"]
  derived_from: []
  supersedes: []
---

# 动态分块（Dynamic Tiling）

动态分块根据运行时的有效长度决定块形状。以混合专家层为例，只有门控选完专家，程序才知道每位专家在这一批实际收到多少词元。[STeP 第 5.2 节](https://weiya711.github.io/publications/asplos2026step.pdf)

## 尾块的有效行

比如一批八个词元依次分给 A、B、A、A、B、A、B、A。抽出发往 A 的五项，按到达顺序重新编号为 1 到 5。如果其中两次发往 B 的路由改投 A，A 就收到七项。

若每块上限为四行，五个词元可以拆成 4 和 1。固定四行表示需要补齐三个槽。动态尾块只保存最后一行。改为七项后只差一个槽。若正好八项，两种表示都没有填充。

![灰色叉号标出填充位置。选择七个词元，比较尾块形状。](@asset/dynamic-tiling/trace.zh.html?instance=dynamic-tiling)

## 大小变化传到哪里

下游需要从形状或流边界知道实际行数。若仍以四行写回，节省的只是上游存储；若读写和计算都能跳过空行，才有机会同时减少流量和工作量。控制和地址生成也要能处理不满块。

[变长流](../information_b51629eeef97/index.md)描述长度变化，[阵列触发](../information_78eda4a1920c/index.md)决定同时执行几行。即使尾块只占一行，硬件也可能用完整一次阵列操作处理它。
