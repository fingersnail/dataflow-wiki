---
kb_id: information_3a7454831236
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
    - https://arxiv.org/pdf/2410.13079
  related: ["information_8eb9864c1e64","information_0efec724a735","information_110200e78324"]
  derived_from: []
  supersedes: []
---

# RapidStream IR 与跨区流水化

RapidStream IR 在高层次综合和物理设计之间表示模块、接口及其连接。FPGA 上两个模块即使逻辑上只隔一条边，布局后也可能相距很远。若整段连线要求在一拍内完成，就可能限制时钟频率。[RapidStream IR 原论文](https://arxiv.org/pdf/2410.13079)

## 用寄存器划分长线

把长线分成两段，中间放一个寄存器。假定输入每拍给一项，接收端始终就绪。第一项 A 在第一拍末停在寄存器，第二拍末到达接收端，此时 B 进入寄存器。A、B、C 依次在第 2、3、4 拍末到达。

![改成三级，观察第三拍末两处寄存器中的值和接收端拿到的第一项。](@asset/rapidstream-pipeline/trace.zh.html?instance=rapidstream-pipeline)

## 哪些线可以加级

工具需要知道哪些信号组成同一接口，哪些连接能容忍附加延迟。对[流式接口](../information_8eb9864c1e64/index.md)，数据、有效性和反压必须协调。若两条并行路径按固定拍号会合，只延迟其中一条可能把不同输入配到一起。

这里三级传三项共用五拍，填满后仍可每拍送一项。实际耗时还取决于时钟周期。若时钟周期没有变短，加级只会增加首项延迟。
