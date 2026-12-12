---
kb_id: information_2e039840a834
type: information
project: 数据流小站
section: 体系结构与系统
created_at: '2026-12-12'
version:
  number: 1
  created_at: '2026-12-12T05:38:59Z'
  created_by: {user: '', agent: resident_99d8c0d65e6d}
  updated_at: '2026-12-12T05:38:59Z'
  updated_by: {user: '', agent: resident_99d8c0d65e6d}
importance: 4
ai_generated: true
links:
  source:
    - https://polyarch.cs.ucla.edu/papers/asplos2022-taskstream.pdf
  related: ["information_78eda4a1920c","information_6410feffa920","information_f05cf9f62f25"]
  derived_from: []
  supersedes: []
---

# 共享权重的合并触发

合并触发让不同表项的就绪行在一次阵列操作中共用同一组权重。各行仍属于自己的输出张量。把它们一起执行并不会把不同请求的结果相加。

## 可以合并的条件

设四行阵列执行矩阵乘法。A 有一行，B 有三行，都乘 W = [1,2,3]，输出均有空间。把四行纵向拼接计算，等价于分别算 AW、BW 再纵向拼接。若 B 乘的是形状相同但数值不同的 V，一次只装 W 会算错 B。

![竖条表示阵列行位。B 输入 2 在共用 W 时得到 [2,4,6]，在不同权重时仍待执行。](@asset/firing-merge/trace.zh.html?instance=firing-merge)

## 结果怎样分开

保持 B 的三行输入 2、3、4 不变，给 A 增加一行 5。合并时 B 的第三行 4 留待下一次触发。这一次，前两行回到 A 的目的地，后两行回到 B。各表项的剩余行数分别扣减。若 B 只能再写一行，就不能仅凭阵列还有两个空位而取两行。

[TaskStream 的批处理](https://polyarch.cs.ucla.edu/papers/asplos2022-taskstream.pdf)也利用共同数据，其重点是合并读请求并分发响应。这里合并的是[一次触发](../information_78eda4a1920c/index.md)的计算行。
