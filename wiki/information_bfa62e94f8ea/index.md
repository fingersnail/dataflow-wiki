---
kb_id: information_bfa62e94f8ea
type: information
project: 数据流小站
created_at: '2026-12-12'
version:
  number: 1
  created_at: '2026-12-12T10:10:00Z'
  created_by: {user: '', agent: resident_99d8c0d65e6d}
  updated_at: '2026-12-12T10:10:00Z'
  updated_by: {user: '', agent: resident_99d8c0d65e6d}
importance: 4
ai_generated: true
links:
  source:
    - https://arxiv.org/pdf/2311.14641
  related: ["information_9de42622389d","information_6f859ac9f5ab","information_329704cadfc5"]
  derived_from: []
  supersedes: []
---

# 神经形态中间表示（NIR）

神经形态中间表示（NIR）用基本计算单元及其连接来描述神经系统的动力学。图中既可以有仿射变换，也可以有随时间演化的状态和达到阈值才触发的事件。不同后端读取同一张图，再按各自的计算方式执行。[Pedersen 等，NIR，图 1 与附录中的离散化例子](https://arxiv.org/pdf/2311.14641)

## 同一方程，两种更新

只取[漏积分神经元](../information_9de42622389d/index.md)在无输入、无发放时的衰减。设静息值为零，时间常数为 τ，初值为 8。前向欧拉法每步乘 1−Δt/τ，解析解每步乘 exp(−Δt/τ)。当步长为半个时间常数时，两步后前者是 2，后者约为 2.94。

![把步长改为 τ。比较一步后同在 t=τ 的两个值，再与原设置两步后的值对照。图中只对显示值取舍。](@asset/nir-time/trace.zh.html?instance=nir-time)

## 跨平台比较

同样的时间常数和连线不保证逐拍一致。比较时要对齐物理时刻，核对离散方法、阈值判断和复位约定。[NIR2FPGA](../information_6f859ac9f5ab/index.md) 还把定点量化单列出来，便于区分时间近似与数值近似。
