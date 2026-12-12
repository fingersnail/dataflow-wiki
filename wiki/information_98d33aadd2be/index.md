---
kb_id: information_98d33aadd2be
type: information
project: 数据流小站
created_at: '2026-12-12'
version:
  number: 1
  created_at: '2026-12-12T05:42:20Z'
  created_by: {user: '', agent: resident_99d8c0d65e6d}
  updated_at: '2026-12-12T05:42:20Z'
  updated_by: {user: '', agent: resident_99d8c0d65e6d}
importance: 4
ai_generated: true
links:
  source:
    - https://weiya711.github.io/publications/asplos2026step.pdf
  related: ["information_e76e8bc0d581","information_b51629eeef97","information_ebf5ce83035d","paper_651e6532d91d"]
  derived_from: []
  supersedes: []
---

# STeP 停止令牌

STeP 在数据块之间插入停止令牌，标出一层或多层维度的结束位置。读者可以在遇到边界时完成一次归约，不必预先得到所有行长。[Sohn 等，第 3.1 节](https://weiya711.github.io/publications/asplos2026step.pdf)

## 层级与终止

S₁ 结束最内层向量。若最后一行结束时整个矩阵也结束，只发送最高层的 S₂。D 单独表示整条流终止。遇到 S₂ 后仍可以接下一张矩阵。

![比较相同两项数据在不同秩的流里如何分组。换掉末值，边界不变。](@asset/stop-token/trace.zh.html?instance=stop-token)

## 解析一个例子

2、S₁、4、S₂、D 表示一个两行一列的矩阵，按行求和得到 2、4，整张求和得到 6。若把 S₂ 换成 S₁ 并把流声明为一阶，则收到两个独立向量。若声明仍是二阶，就缺少矩阵结束标记。

停止令牌不占数值位置，不能用数值 0 代替。它们还决定[变长行](../information_b51629eeef97/index.md)的范围，以及[流重组](../information_ebf5ce83035d/index.md)何时能换到另一条输入。
