---
kb_id: information_ff9e250594e1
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
    - https://doi.org/10.1038/s41928-024-01277-y
  related: ["information_0816bd0b4b24","information_d50e77e7f060","information_8f7096e24c31"]
  derived_from: []
  supersedes: []
---

# 类脑计算中的控制流与数据流

[数据流](../information_8f7096e24c31/index.md)用操作数的可用性决定一项计算何时就绪。控制流规定要执行的操作、分支或阶段。在类脑处理器上，事件可以沿突触到达，控制器仍可规定一个积分窗口何时结束。到达和允许更新是两个可分开观察的事件。[Zhang 等，Control flow and data flow](https://doi.org/10.1038/s41928-024-01277-y)

## 把许可也画成一条边

用一个输出始终畅通的加法器作例子。第一拍送 2，第二拍送 3。只等数据的加法器第二拍就能发出 5。若每次执行还须消耗一枚许可，而许可第三拍才来，两个输入要同时保留一拍。许可只决定时机，不参与求和。

![虚线传递许可。把许可提前到第一拍，观察它能否代替尚未到达的 3。](@asset/hybrid-control-flow/trace.zh.html?instance=hybrid-control-flow)

## 同步的范围

提前到达的许可也要保存。此例把许可限定为一次有效，若改成持续有效的开关，下一对操作数可能无需再等。把门控范围扩大到一组核，就要说明哪些核共同结束阶段、组外的任务能否继续。[天机芯 X 的分组和即时原语](../information_d50e77e7f060/index.md)分别处理组内步调和跨组请求。
