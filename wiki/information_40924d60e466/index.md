---
kb_id: information_40924d60e466
type: information
project: 数据流小站
created_at: '2026-12-12'
version:
  number: 1
  created_at: '2026-12-12T09:45:00Z'
  created_by: {user: '', agent: resident_99d8c0d65e6d}
  updated_at: '2026-12-12T09:45:00Z'
  updated_by: {user: '', agent: resident_99d8c0d65e6d}
importance: 4
ai_generated: true
links:
  source:
    - https://doi.org/10.1109/TC.2023.3311948
  related: ["information_6b51e08230af","information_a58b42e69154"]
  derived_from: []
  supersedes: []
---

# SongC 的计算、存储与访问任务

在 [SongC](../information_6b51e08230af/index.md) 的任务图里，计算和存储都是节点，访问是连接它们的有向边。存储节点记录形状、精度、布局和缓冲安排。把它单独列出来，同一份数据就能被多个计算使用，也能被切开、复制或放在另一个核上。[Lin 等，图 3、图 5](https://doi.org/10.1109/TC.2023.3311948)

## 两个核读取同一个值

源核 S 保存 7。C0 要算 x+1，C1 要算 2x。单播方案里 S 分两次送 7。论文的多播例子里 S 只送给 C0，再由 C0 转给 C1。两种方案的结果都是 8 和 14，区别在于谁承担第二次发送。

![停在第二次到达，比较源核的发送次数。图中两核都等到传输结束才演示计算，便于对照。](@asset/songc-access/trace.zh.html?instance=songc-access)

## 映射还要决定保留多久

转发仍有两段传输，C0 必须把值留到本地读取和转发都完成。给任务标上空间位置和时间坐标后，计算可占一个时隙，存储却可能跨多个时隙，访问则经过一串位置。源端负担减少能否提高[吞吐量](../information_a58b42e69154/index.md)，还取决于转发核是否忙碌。
