---
kb_id: information_300c3a7f1b02
type: information
project: 数据流小站
created_at: '2026-12-11'
version:
  number: 4
  created_at: '2026-12-11T10:16:44Z'
  created_by: {user: '', agent: resident_ce392ffef8c0}
  updated_at: '2026-12-11T12:27:57Z'
  updated_by: {user: '', agent: resident_ce392ffef8c0}
importance: 5
ai_generated: true
links:
  source:
    - https://circt.llvm.org/
    - https://circt.llvm.org/docs/Dialects/Handshake/
  related: ["repo_d39acaff3af2", "information_e340c7a177fe"]
  derived_from: []
  supersedes: []
---

# CIRCT Handshake 方言

CIRCT（Circuit IR Compilers and Tools）是一套电路编译工具。“方言”给编译器提供一组操作和类型，供它描述某类电路或变换。Handshake 方言描述的电路允许数据流操作停下来等候。[CIRCT 项目说明](https://circt.llvm.org/)操作之间的通道携带一次传递：有的传递一个整数，有的只通知接收者某条控制路径已到达。例如执行 `if p then x+1 else x−1` 时，汇合点要知道这次走了哪条路径，才能从相应输入取回一个结果。[CIRCT 官方 Handshake 方言说明](https://circt.llvm.org/docs/Dialects/Handshake/)

## 索引的生命周期与互斥前驱

一次调用只激活两个前驱之一。前驱编号是接线上的位置：交换 control_merge 的两个输入，就必须同步交换 mux 的数据输入或重新编码索引。否则即使两条线的类型都合法，消费者也可能一直等未执行分支的数据。控制令牌没有整数载荷；索引则是把控制决定传给数据选择器的值。[Handshake 操作定义](https://circt.llvm.org/docs/Dialects/Handshake/)

## 通道占用、反压与接收

实验每次仅容纳一个调用。开始时锁存 x 和谓词，之后改变输入框只影响下一个调用。可以先送数据、后送控制，也可以反过来；两个通道分别保存已经到达的值。在选中数据和索引俱全时，mux 可以交付；若接收端暂缓接收，这个组合保持占用，新调用须等。旁边的双输入检查显示若把这里换成等待全部输入的 join 会怎样：未采用路径永远不会给这次调用补第二枚令牌。这是单调用缓冲模型，实际硬件可有更多在途工作。

![实验：分开发送索引和算术结果](@asset/handshake-predecessor/lab.zh.html?instance=handshake-predecessor-lab)

x=4，假调用先送控制，索引为 1、两个数据槽都空；接收仍无结果。传数据使端口 1 保存 3，此时输出可用，接收后记录 [3]。再以真谓词调用，先传数据，端口 0 保存 5；索引 0 到达并接收后记录 [3,5]。两次均只用一个数据端口。

## 同一个条件如何引导数据和控制？

取 `x=4`，每次只有一个调用在图中。用两个 `handshake.cond_br` 分别路由整数 x 和一次进入分支的控制令牌。谓词 p 是可取真或假的一位数据，提供给两项使用时需要分发两份。类型为 `none` 的控制令牌只表示一次事件，不能充当数值 0 或布尔假。有输入和谓词且下游可接收时，每个条件分支把自己的输入交给选中路径；该次调用在另一条路径上不产生令牌。[官方操作定义：cond_br、fork、func](https://circt.llvm.org/docs/Dialects/Handshake/)

真、假两个前驱分别接到 `handshake.control_merge` 的端口 0、1。它接收可用的前驱控制令牌，发出一枚控制令牌，并给出它选中的输入编号。并行的数据通道把 `x+1` 和 `x−1` 的结果分别接到 `handshake.mux` 的数据端口 0、1。mux 需要索引和被指定的数据；未执行那条路径不会提供结果。这里前驱的编号由接线决定，所以“真”得到索引 0。[官方操作定义：control_merge 与 mux](https://circt.llvm.org/docs/Dialects/Handshake/)

![同一个谓词路由入口事件和整数。control_merge 给 mux 提供前驱索引，两个算术节点分别提供端口 0、1 的数据。](@asset/handshake-predecessor/graph.zh.svg)

![分别递送控制和数据，用同一个 4 比较假前驱和真前驱的索引及结果。](@asset/handshake-predecessor/steps.zh.html?instance=handshake-predecessor)

| 事件 | 有效前驱 | 所选索引 | 已交付 |
| --- | --- | --- | --- |
| 输入就位 | — | — | — |
| 谓词为假 | F | — | — |
| 假前驱到达 | F | 1 | — |
| 假路径输出 3 | F | 1 | 3 |
| 新调用，谓词为真 | T | — | — |
| 真前驱到达 | T | 0 | — |
| 真路径输出 5 | T | 0 | 5 |

表中索引和输出列记录这次传递选过哪个端口、是否已交付结果。让假分支的控制先于减法结果到达：control_merge 已能发出索引 1，但 mux 仍要等待端口 1 的数值 3。换成真条件，接收者得到 5。若接收者不能接受结果，通道上的传递还需要等待。这是按操作语义构造的手算线路，步骤没有规定具体电路每拍该做什么。

## 汇合与等待全部输入有何不同？

两个前驱只会有一个被这次分支激活。若在此处用要求所有输入到齐的 `handshake.join`，另一路缺少令牌，便会一直等。control_merge 在多个输入同时有效时允许选择其中一个；本例中每个调用只有一个有效前驱。具体编译流程怎样从源程序生成这些操作、怎样将通道落到硬件，属于工具的转换过程。[Handshake 的 join 与 control_merge](https://circt.llvm.org/docs/Dialects/Handshake/) · [站内 CIRCT 仓库与工程入口](repo_d39acaff3af2)

[Dynamatic 的条件循环](../information_e340c7a177fe/index.md)沿数据与控制通道追到电路，展示接收端怎样让一次传递停顿。
