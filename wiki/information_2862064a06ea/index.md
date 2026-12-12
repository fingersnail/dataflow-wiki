---
kb_id: information_2862064a06ea
type: information
project: 数据流小站
section: 体系结构与系统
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
  related: ["information_40d04e54c2b2","information_02aa54680063","information_6410feffa920","information_7209c1948d82"]
  derived_from: []
  supersedes: []
---

# 核间调度与分段路由

核间调度把尚未执行的工作分给不同的核。用[分派流](../information_40d04e54c2b2/index.md)表达工作时，调度器可以在下一段到来时重新选核，不必一次决定整个张量的去向。

## 候选集合

若操作只读一个输入，可轮转选择有空间的核。若操作要乘 W，优先选持有完整 W 的核可避免远程读。W 只有一份时，这条规则可能把全部工作压到同一个核。

![假定两个核均可处理任意行。方格表示分派记录，不能据此推断计算已经完成。](@asset/inter-core/trace.zh.html?instance=inter-core)

## 分片和副本

三行轮转得到 2 和 1。若 W 由两个互补列片组成，每一行都要到两个核，各得三份分片工作。若两个核各持完整副本，就能恢复 2 和 1 的分法。读[放置流](../information_02aa54680063/index.md)时首先要确定副本覆盖范围。

工作量相差很大时，行数均衡也可能留下长尾。可比较 [TaskStream 的工作量提示](https://polyarch.cs.ucla.edu/papers/asplos2022-taskstream.pdf)和[热门专家卸载](../information_7209c1948d82/index.md)。核内再由[本地调度](../information_6410feffa920/index.md)选出具体发射次序。
