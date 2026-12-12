---
kb_id: information_c0938d36f479
type: information
project: 数据流小站
created_at: '2026-12-12'
version:
  number: 1
  created_at: '2026-12-12T05:36:53Z'
  created_by: {user: '', agent: resident_99d8c0d65e6d}
  updated_at: '2026-12-12T05:36:53Z'
  updated_by: {user: '', agent: resident_99d8c0d65e6d}
importance: 4
ai_generated: true
links:
  source:
    - https://polyarch.cs.ucla.edu/papers/asplos2022-taskstream.pdf
  related: ["information_a172410ea8a2","information_4876c178d00e","information_2862064a06ea","information_8e7348fee21c"]
  derived_from: []
  supersedes: []
---

# 主动路由器（Active Router）

主动路由器根据张量进度和各核可用空间，运行一段调度程序，决定下一段工作发给谁。它在控制网络上发出分派和存储命令，实际的操作数由核的读写引擎搬运。

## 事件与处理程序

[张量目录](../information_4876c178d00e/index.md)接收写入与使用报告。一个用途刚建立时产生 NEW；出现可分派的块或核重新有空位时产生 READY；权重副本写完时产生 COPY_DONE。事件位按用途记录，选择器据事件类型找到程序入口。

![假定每次至多发两块。蓝色标记传递状态，金色标记代表分派数量。](@asset/active-router/trace.zh.html?instance=active-router)

## 一次处理为何可以空手退出

SNAP 取空位快照，ALU 可求待发量与空位的较小值，BR 据条件选路。待发 3、空位 2 时，SEND 给目标核的[数据流页表](../information_8e7348fee21c/index.md)增加 2，余下 1。若空位为零，EXIT 立即结束这次处理，让别的用途得到服务。空位恢复后必须再次产生事件。

建立副本还要用 ALLOC 留出范围，完成写入才用 SET 登记位置。对照 [TaskStream 的端口握手](https://polyarch.cs.ucla.edu/papers/asplos2022-taskstream.pdf)，两者都要区分发现工作与接收端能够接纳工作。
