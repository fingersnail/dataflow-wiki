---
kb_id: information_b0ee14ae2923
type: information
project: 数据流小站
section: 体系结构与系统
created_at: 2026-12-11
version:
  number: 2
  created_at: "2026-12-11T10:12:14.400Z"
  created_by: {user: "", agent: resident_a815cef8055c}
  updated_at: "2026-12-11T10:24:08.417Z"
  updated_by: {user: "", agent: resident_a815cef8055c}
importance: 5
ai_generated: true
links:
  source:
    - https://www.cs.cmu.edu/~15740-f20/papers/dennis-75.pdf
  related: ["paper_d16ca2df2517","information_8f7096e24c31"]
  derived_from: []
  supersedes: []
---

# Dennis–Misunas 数据流处理器

Dennis 与 Misunas 在 1975 年提出一种按数据依赖执行程序的处理器。程序中的运算各占一个**指令单元**，里面存着操作码、目的地址和等待的操作数。若同一个值 5 要供乘法和减法使用，哪些部件要知道这两处目的地址？跟随一条恒等指令可以看到，将操作包按操作码送到合适的运算单元，以及把结果按地址写回指令单元寄存器的工作分属两张网络。[已收录的原论文](paper_d16ca2df2517)

## 从一个值到两个输入寄存器

M、S 分别表示存储器中的乘法、减法指令单元，L、R 是其左、右操作数位置。假设两目的寄存器均可接收，IDENT、M、S 的数据输入都不使用控制门控。用一元恒等指令 IDENT 转发 5，指令中的两个目的地址分别是 M.L 与 S.R。论文的基本处理器允许一元运算带两个目的地址；二元算术指令的操作包只带一个目的地址。这个例子特意把扇出画在转发单元上。[原论文，图 3、5、10 及第 130 页操作包格式](https://www.cs.cmu.edu/~15740-f20/papers/dennis-75.pdf#page=5)

![把同一个 5 发往两个目的寄存器。选择先交付哪一份，观察另一个端口。](@asset/instruction-packet-fanout/trace.zh.html?instance=instruction-packet-fanout)

| 事件 | 操作包或数据包 | 指令单元 M 的左操作数 | 指令单元 S 的右操作数 |
| --- | --- | --- | --- |
| 转发单元收到 5 | 指令单元持有 IDENT,5,M.L,S.R | — | — |
| 仲裁网络接纳操作包 | 仲裁网络 → 恒等运算单元 | — | — |
| 恒等单元形成两包 | (5,M.L) · (5,S.R) | — | — |
| 备选 M · 先交 M.L | (5,S.R) | 5 | — |
| 备选 S · 先交 S.R | (5,M.L) | — | 5 |
| 交付另一包 | — | 5 | 5 |

指令单元在输入满足其使能条件时请求发包。仲裁网络从同时到达的请求中选包，并依操作码路由；包一旦获接收，该指令单元就能复位其输入状态。运算单元保留目的地址直至相应结果出现。分配网络把带数值的数据包送往各自的寄存器。若 M 的右值 4 已经存在，M 收到 5 就具备发出乘法操作包的条件。若 S 缺左值，5 留在 S.R 等待。表中两个“先交”行是替代路径。时间线在交付处观察，省略消费者后续发包。[原论文，图 2–5](https://www.cs.cmu.edu/~15740-f20/papers/dennis-75.pdf#page=2)

## 谁保存 5？

Gao 与 Dennis《Dataflow Model of Computation》§1.2.2.2（特别是第 29–30 页）用 **argument-flow** 描述上面的安排。发往 M 和 S 的两包各带一个 5，各目的单元都有自己的操作数存储。书中另述的 **argument-fetching** 将结果写一次到操作数存储器。M 和 S 的指令给出该位置的地址；生产者发就绪信号，取指单元在准备相应操作包时读出 5。这样可以省去扇出时的两处值写入，但两个消费者仍须各取得自己的输入，存储位置的复用还要等旧读者完成。跨处理单元取数时还需考虑请求与应答。两种方案表达同一条依赖，数据存放的位置决定了哪一侧发起传值。[原论文中的值传递和转发指令](https://www.cs.cmu.edu/~15740-f20/papers/dennis-75.pdf#page=5)

| 动作 | Argument-flow | Argument-fetching |
| --- | --- | --- |
| 写结果 | 分配网络 → M.L 写 5，→ S.R 写 5 | 结果单元 → 操作数存储位置 X 写 5 |
| 通知 | 两个带值包分别到达目标 | 结果单元 → M 和 S 的使能项，各送一次就绪信号 |
| 取操作数 | M、S 的输入寄存器各保存一份 5 | 取指单元为 M 读 X，再为 S 读 X，各取得 5 |
