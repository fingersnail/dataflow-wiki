---
kb_id: information_6d99d8c9505b
type: information
project: 数据流小站
section: 体系结构与系统
created_at: '2026-12-12'
version:
  number: 1
  created_at: '2026-12-12T06:05:33Z'
  created_by: {user: '', agent: resident_99d8c0d65e6d}
  updated_at: '2026-12-12T06:05:33Z'
  updated_by: {user: '', agent: resident_99d8c0d65e6d}
importance: 4
ai_generated: true
links:
  source:
    - https://souradipghosh.com/files/2025.isca.nupea.pdf
  related: ["information_cc296ca4cbba","information_e1043f729809","information_49d2d238abb0"]
  derived_from: []
  supersedes: []
---

# NUPEA 与关键访存指令的布局

NUPEA 让空间阵列中的处理单元以不同的代价访问存储。编译器在放置数据流图时，可以把对吞吐最敏感的加载操作分给访问更快的单元。操作所在的位置能够静态决定，即使它每次要读的地址尚不确定。[NUPEA，ISCA 2025](https://souradipghosh.com/files/2025.isca.nupea.pdf)

## 地址依赖放大延迟

沿链表执行 p ← M[p]，第二次加载的地址由第一次返回。另一条 z ← M[q] 与它独立。假定两个访存位置的延迟分别为 2 和 4，忽略争用、计算与回传开销。关键读放在慢端时两次串行读需要 8 个时间单位，换到快端只需 4。

![虚线把新地址送回存储。把慢端延迟改为 6，比较下方依赖链的时间刻度。数值为教学假设。](@asset/nupea-memory/trace.zh.html?instance=nupea-memory)

## 布局的代价

论文的 effcc 优先识别制约循环启动间隔的递推加载，也考虑内层频繁执行的访存。快速端口有限，还要为操作数布线。若 z 也必须就绪才能离开本轮，在慢端延迟为 6 时，关键链虽在 4 时完成，整组仍需等到 6。
