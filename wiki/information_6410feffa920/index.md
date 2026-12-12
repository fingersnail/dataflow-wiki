---
kb_id: information_6410feffa920
type: information
project: 数据流小站
created_at: '2026-12-12'
version:
  number: 1
  created_at: '2026-12-12T05:38:21Z'
  created_by: {user: '', agent: resident_99d8c0d65e6d}
  updated_at: '2026-12-12T05:38:21Z'
  updated_by: {user: '', agent: resident_99d8c0d65e6d}
importance: 4
ai_generated: true
links:
  source:
    - https://polyarch.cs.ucla.edu/papers/asplos2022-taskstream.pdf
  related: ["information_78eda4a1920c","information_2862064a06ea","information_2e039840a834","information_f05cf9f62f25"]
  derived_from: []
  supersedes: []
---

# 核内调度

核内调度在已经分给同一核的工作中选择下一次[阵列触发](../information_78eda4a1920c/index.md)。即使[核间分派](../information_2862064a06ea/index.md)完全相同，选择顺序也会改变下游得到首个结果的时间。

## 连续服务和轮转

A 有三次工作，B 有两次，每次占一个时段。两者始终有资格执行。连续服务得到 AAABB，轮转得到 ABABA。总时长都是五个时段，但依赖 B 首项的下游可以早两个时段开始。

![C 行是阵列的执行顺序，B 行只标出其中的 B。增加一次 A，观察 B 首次执行的位置。](@asset/intra-core/trace.zh.html?instance=intra-core)

## 谁先执行能缓解拥塞

本地缓冲接近满时，可以优先消费本地数据，或暂缓会向本地大量写入的工作。若一个输入还有别的读者，消费它未必立刻释放空间。专家门控或剪枝这样的决策也值得优先考虑，它们会揭示后续有哪些工作。

选择表项以后还可以[合并触发](../information_2e039840a834/index.md)或[限时等候](../information_f05cf9f62f25/index.md)。与 [Delta 的就绪队列](https://polyarch.cs.ucla.edu/papers/asplos2022-taskstream.pdf) 比较时，需要分别记录选择顺序和每次取走的行数。
