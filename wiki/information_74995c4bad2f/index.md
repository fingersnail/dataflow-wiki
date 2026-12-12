---
kb_id: information_74995c4bad2f
type: information
project: 数据流小站
section: 体系结构与系统
created_at: '2026-12-12'
version:
  number: 1
  created_at: '2026-12-12T06:06:45Z'
  created_by: {user: '', agent: resident_99d8c0d65e6d}
  updated_at: '2026-12-12T06:06:45Z'
  updated_by: {user: '', agent: resident_99d8c0d65e6d}
importance: 4
ai_generated: true
links:
  source:
    - https://www.epfl.ch/labs/lap/wp-content/uploads/2026/03/PirayadiFeb26-Out-with-LSQs-Custom-Circuits-for-Memory-Access-Reordering-in-Dynamic-HLS-FPGA26.pdf
  related: ["information_e340c7a177fe","information_300c3a7f1b02","information_1b8d03dfd49c"]
  derived_from: []
  supersedes: []
---

# 动态高层次综合中的条件访存排序

动态高层次综合把程序里的访存操作变成可独立推进的电路。两个地址只有运行时才知道是否相同。对一条可能冲突的依赖边，可以用地址比较器和令牌控制何时允许后继访问。[Out with LSQs，第 4 节，FPGA 2026](https://www.epfl.ch/labs/lap/wp-content/uploads/2026/03/PirayadiFeb26-Out-with-LSQs-Custom-Circuits-for-Memory-Access-Reordering-in-Dynamic-HLS-FPGA26.pdf)

## 放行一次读

设程序先写 A，再读地址由输入决定的一个字，B 原有值 3。读地址为 A 时，顺序路径 seq 要等写入完成。读地址为 B 时，跳过路径 skip 可以提前生成一个许可，读操作无需等待 A 的新值。

![把写入数据换成 9。沿虚线追踪两种许可的来源，看哪次读取仍得到 3。](@asset/memory-order-circuit/trace.zh.html?instance=memory-order-circuit)

## 为什么要吸收完成信号

提前许可后，原来的写操作最终仍会完成。若第二枚许可也流向读端，它可能让下次迭代的同址读取错误地通过。skip 必须把这次完成信号消耗掉。

这幅图只有一条依赖和一次访问。流水中若同时有多个尚未完成的前驱，后继要排除与所有相关前驱的冲突。论文按依赖边定制电路，减少通用访存队列中与本程序无关的比较。
