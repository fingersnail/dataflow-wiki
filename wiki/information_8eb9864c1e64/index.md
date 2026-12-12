---
kb_id: information_8eb9864c1e64
type: information
project: 数据流小站
section: 体系结构与系统
created_at: '2026-12-12'
version:
  number: 1
  created_at: '2026-12-12T06:09:27Z'
  created_by: {user: '', agent: resident_99d8c0d65e6d}
  updated_at: '2026-12-12T06:09:27Z'
  updated_by: {user: '', agent: resident_99d8c0d65e6d}
importance: 4
ai_generated: true
links:
  source:
    - https://www.sfu.ca/~zhenman/files/J14-TRETS2023-TAPA.pdf
  related: ["information_3a7454831236","information_98d33aadd2be","information_f570fed075a0"]
  derived_from: []
  supersedes: []
---

# TAPA 流接口与事务边界

TAPA 用显式任务和流描述 FPGA 上并行工作的模块。写端 ostream 把令牌追加到队尾，读端 istream 可以查看队首再决定是否消费。一个物理通道可以连续承载多次事务。[TAPA 第 3.3.1 节](https://www.sfu.ca/~zhenman/files/J14-TRETS2023-TAPA.pdf)

## 查看与取走

通道含 2、5 和结束令牌 EoT。peek 返回 2，但下一次读仍得到 2。read 返回 2 并把它移走，下次读就得到 5。如果下游还不能接纳结果，可以先查看再决定是否推进输入。

![改用结束符作队首。左图用 eot 检查，右图用 open 消费，比较 5 何时成为队首。](@asset/tapa-channel/trace.zh.html?instance=tapa-channel)

## 结束和暂时无数据

写端 close 在已有数据后追加一个 EoT。读端看到它，说明本次事务结束，取走它后可以处理下一次事务。两个结束符之间只有 5，就表示中间一段只有一项。空队列只表示此刻无令牌可读。

有界流满时写端可能受阻，读空时读端也可能等待。即便是结束令牌也需要通道容量。具有多层维度的 [STeP 停止令牌](../information_98d33aadd2be/index.md)还要描述结束了哪一级维度。
