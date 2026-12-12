---
kb_id: information_91e7152a9bee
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
    - https://doi.org/10.1126/scirobotics.abk2948
  related: ["information_6fafbb572aa5","information_d50e77e7f060","information_0816bd0b4b24"]
  derived_from: []
  supersedes: []
---

# Rivulet 执行模型

Rivulet 把一项神经网络活动表示为一组有地点和时间的执行单元。地点可以是一个核，时间单位可以是一轮调度窗口。同一个核在两个时隙对应两个执行单元。这使跨核传值和同核保存状态能用相同的坐标来描述。[Ma 等，图 2，Activity model](https://doi.org/10.1126/scirobotics.abk2948)

## 五元组里的两种映射

E 列出占用的执行单元，S 是权重和操作码等静态数据，D 是激活值和中间状态等动态数据。第四项把 S 放到所需单元。第五项为 D 指定源和目的执行单元，目的时间必须大于或等于源时间。

## 静态权重与动态结果

在 (核 0, 时隙 1) 用权重 2 乘输入 3，得到 6。权重 2 属于 S，中间结果 6 属于 D。下一个操作消费 6 并加 1。换核执行要安排传输，留在原核也得保留 6，直到下一次使用。图中浅蓝格表示执行，黄色格表示待用的值。

![把消费推迟到第三个时隙，检查第二个时隙空出时，哪个值仍不能覆盖。动画停帧表示处理阶段。](@asset/rivulet-time/trace.zh.html?instance=rivulet-time)

坐标给出了依赖的两个端点。能否如期完成，还取决于[天机芯 X](../information_6fafbb572aa5/index.md) 的可用存储、传输时间和[分组时序](../information_d50e77e7f060/index.md)。
