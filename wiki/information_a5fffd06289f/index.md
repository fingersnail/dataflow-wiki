---
kb_id: information_a5fffd06289f
type: information
project: 数据流小站
created_at: '2026-12-11'
version:
  number: 2
  created_at: '2026-12-11T10:36:17Z'
  created_by: {user: '', agent: resident_ce392ffef8c0}
  updated_at: '2026-12-11T12:31:04Z'
  updated_by: {user: '', agent: resident_ce392ffef8c0}
importance: 5
ai_generated: true
links:
  source:
    - https://american.cs.ucdavis.edu/academic/readings/papers/tomasulo-1.pdf
    - https://docs.boom-core.org/en/latest/sections/rename-stage.html
    - https://docs.boom-core.org/en/latest/sections/issue-units.html
    - https://docs.boom-core.org/en/latest/sections/reorder-buffer.html
    - https://dada.cs.washington.edu/smt/
  related: ["information_8f7096e24c31"]
  derived_from: []
  supersedes: []
---

# 乱序发射与数据依赖

处理器能否让后写 R1 的加法赶在先读 R1 的指令之前执行？要看读者需要哪一次写入的结果。下面的四条教学指令按 I1 至 I4 进入窗口，目的寄存器写在最前。P8、P9 是处理器为两次 R1 写入分配的物理寄存器。假设所有其他源都就绪，没有异常、访存或分支，长乘法执行期间仍可使用独立加法器，每次选择机会只发射一项。

```text
I1  MUL R1, R2, R3    → P8
I2  ADD R4, R1, R5    ← P8
I3  ADD R1, R6, R7    → P9
I4  ADD R10, R1, R5   ← P9
```

重命名器按程序顺序处理这四条指令。为 I1 更新 R1 的映射后，I2 把源物理编号 P8 记入自己的队列项；I3 再给 R1 建立新映射 P9，随后 I4 记录 P9。两次写 R1 造成的同名约束由不同编号解除。I1→I2、I3→I4 两条真实的数据依赖保留下来。[BOOM 重命名、映射表与忙表](https://docs.boom-core.org/en/latest/sections/rename-stage.html)

![追踪两次写 R1 的四条指令。逐步查看谁可申请端口、谁实际发射、谁可以提交。](@asset/issue-wakeup-commit/steps.zh.html?instance=issue-wakeup-commit)

| 时刻 | 可申请的指令 | 本步发射 | 已提交前缀 |
| --- | --- | --- | --- |
| 指令进入窗口 | I1, I3 | I1 | — |
| 独立加法被选中 | I3 | I3 | — |
| 短结果唤醒 I4 | I4 | I4 | — |
| 长结果唤醒 I2 | I2 | I2 | I1 |
| 提交其余结果 | — | — | I1 → I2 → I3 → I4 |

## 名称依赖、值依赖与物理目的地

顺序重命名时，每条指令先读取当时的源寄存器映射，再为目的分配新物理名。I2 绑定 I1 的 P8，即使 I3 后来改写 R1 的映射，I2 也不会拿到 I3 的 P9。这样消除了同一建筑寄存器名称造成的假依赖；I2 对 P8 和 I4 对 P9 的真依赖仍须等生产者。物理名和窗口项数量有限，资源不足时前端需暂停分配。[BOOM 重命名级](https://docs.boom-core.org/en/latest/sections/rename-stage.html)

## 可调度窗口与精确的提交边界

本实验每拍至多选一项，乘法有可调延迟，其他加法用一拍。拍初选择，拍末写回，依赖者最早下一拍选择。I1 算 2×3，I3 算 4+5，I2、I4 各把自己绑定的结果加 1。重排序缓冲按程序次序记录未提交指令；写回可以唤醒后继，另按提交键才尝试使队首的结果成为体系结构状态。这种边界也让机器在异常时能保留较老指令的效果并丢弃较年轻工作。实验只展示正常完成。[BOOM 发射](https://docs.boom-core.org/en/latest/sections/issue-units.html)；[重排序缓冲](https://docs.boom-core.org/en/latest/sections/reorder-buffer.html)

![实验：选择发射项，按序提交](@asset/issue-wakeup-commit/lab.zh.html?instance=issue-wakeup-commit-lab)

乘法延迟 3，初始 R1=0。先选最年轻项 I3，拍末 P9=9，I4 已可发射；提交被队首 I1 阻挡。再选最年轻项 I4 得 P11=10。随后发射 I1，三拍后 P8=6，I2 再得 P10=7。依次提交 I1、I2、I3、I4，R1 的可见变化为 0→6→9。若一开始选 I1，可更早启动长乘法，两种次序提交相同数值。

## 就绪、发射、提交分别由谁决定？

忙表记录哪个物理寄存器仍等生产者。唤醒逻辑通知等待该编号的队列项。两个操作数都可用的指令可以申请执行，选择逻辑再根据端口能力和本次可用性挑选。I1、I3 最初同时就绪；假设这次先选 I1，I3 下一次取得加法端口。I3 的结果先唤醒 I4，较慢的乘法随后才唤醒 I2。由此得到发射次序 I1、I3、I4、I2。这里按事件推进，实际唤醒时刻取决于执行单元与旁路。[BOOM 发射槽及选择逻辑](https://docs.boom-core.org/en/latest/sections/issue-units.html)

重排序缓冲区依程序顺序保留未提交指令。较年轻的 I3、I4 即使均已完成，在队首 I1、I2 可退休之前也只能保留其推测结果。最终提交次序为 I1、I2、I3、I4。Tomasulo 在 System/360 Model 91 中用保留站、生产者标记和公共数据总线寻找可用的浮点操作；本文的物理寄存器和按序提交示例依据现代 BOOM 的机制。[Tomasulo 原论文，第 2–4 页](https://american.cs.ucdavis.edu/academic/readings/papers/tomasulo-1.pdf#page=2)。[BOOM 重排序缓冲区](https://docs.boom-core.org/en/latest/sections/reorder-buffer.html)

同步多线程让不同硬件线程的就绪指令有机会同一周期使用共享执行资源；本例的四条指令均来自一个线程，已足以产生乱序发射。程序计数器和分支仍决定这个线程所走的程序路径。[华盛顿大学 SMT 项目](https://dada.cs.washington.edu/smt/)。[数据流架构中的控制流对照](../information_8f7096e24c31/index.md)
