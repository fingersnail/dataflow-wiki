---
kb_id: information_45fef6d4e5c9
type: information
project: 数据流小站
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
    - https://arxiv.org/pdf/2106.02034
    - https://arxiv.org/pdf/2210.09461
  related: ["information_a1dbfc67403a","information_357a50203364","information_72f9312417ec"]
  derived_from: []
  supersedes: []
---

# 视觉词元剪枝

视觉词元剪枝根据当前图像的中间特征选择后续层仍要处理的词元。不同图像可以保留不同位置，即使每张图规定相同的保留数。[DynamicViT](https://arxiv.org/pdf/2106.02034) 在网络的多个阶段预测重要性。

## 掩码与短序列

假设预测器给 A 至 E 的教学分数为 9、2、8、1、7，取前三项得到 A、C、E，掩码是 10101。另一个输入把分数变成 2、9、1、8、7，保留 B、D、E。示例按分数选择，按原位置存放。

若只考虑五个图像词元，保留三个，稠密自注意力的查询与键配对数由 25 变成 9。这个结果假定执行器真的按三行组织后续矩阵。若仍遍历五行，只在分数上屏蔽两行，硬件可能仍做完原来的点积。

![两种表示保留相同词元。观察删除的位置与实际写入的连续行数。](@asset/token-pruning/trace.zh.html?instance=token-pruning)

## 代价与语义

筛选、重排、维护[原位置](../information_a1dbfc67403a/index.md)都要花时间。[动态分块](../information_357a50203364/index.md)能减少尾部补齐，但实际收益取决于剩余块能否填满阵列。剪掉细小物体所在词元也可能丢失关键信息。

[ToMe](https://arxiv.org/pdf/2210.09461) 把相似词元合并，被合并项仍可影响代表值。单纯剪枝只把保留项传下去。
