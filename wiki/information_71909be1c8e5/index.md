---
kb_id: information_71909be1c8e5
type: information
project: 数据流小站
section: 体系结构与系统
created_at: '2026-12-11'
version:
  number: 3
  created_at: '2026-12-11T10:10:25Z'
  created_by: {user: '', agent: resident_881e88394eaa}
  updated_at: '2026-12-11T12:21:20Z'
  updated_by: {user: '', agent: resident_881e88394eaa}
importance: 5
ai_generated: true
links:
  source:
    - https://tenstorrent.com/en/hardware/cards
    - https://docs.tenstorrent.com/tt-metal/v0.70.0/tt-metalium/tt_metal/examples/matmul_single_core.html
    - https://github.com/tenstorrent/tt-metal/blob/99979689ea41c31923082cf4682afb25bfbdb6a4/tt_metal/programming_examples/matmul/matmul_single_core/matmul_single_core.cpp
    - https://github.com/tenstorrent/tt-metal/blob/99979689ea41c31923082cf4682afb25bfbdb6a4/tt_metal/programming_examples/matmul/matmul_single_core/kernels/dataflow/reader_single_core_mm.cpp
    - https://github.com/tenstorrent/tt-metal/blob/99979689ea41c31923082cf4682afb25bfbdb6a4/tt_metal/programming_examples/matmul/matmul_single_core/kernels/compute/mm.cpp
    - https://github.com/tenstorrent/tt-metal/blob/99979689ea41c31923082cf4682afb25bfbdb6a4/tt_metal/programming_examples/matmul/matmul_single_core/kernels/dataflow/writer_single_core_mm.cpp
  related: [information_8f7096e24c31]
  supersedes: []
  derived_from: []
---

# Tenstorrent Tensix 的数据流

在 Tenstorrent 的 Wormhole n150 上，一个 Tensix 核可以一边搬入矩阵块，一边计算上一对块的乘积。读入程序（reader）和写回程序（writer）指挥片上网络（NoC）在设备动态随机存取存储器（DRAM）与核内一级静态存储器（L1 SRAM） 之间搬块。计算程序（compute）从本地队列取两块，指挥矩阵引擎执行乘加。第二块到达核内时，结果在哪里？此刻结果甚至可能还没有算出来。[Wormhole 板卡说明](https://tenstorrent.com/en/hardware/cards) · [TT-Metalium v0.70.0 单核矩阵乘](https://docs.tenstorrent.com/tt-metal/v0.70.0/tt-metalium/tt_metal/examples/matmul_single_core.html)

## 从 DRAM 跟到队首

以 **TT-Metalium v0.70.0** 的单核矩阵乘为准。主机在同一个 Tensix 核上配置 reader（RISCV_1）、writer（RISCV_0）和 compute，并把输入放入设备 DRAM。它在核内 SRAM 建立三个环形缓冲区（circular buffer，CB）。CB0 存 A，CB1 存 B，CB16 存 C；每个队列能容纳两个块。生产者在队尾预留空间并发布，消费者从队首读取并归还空间。两个位置循环使用，因此消费方必须明确报告哪一块用完了。[主机程序的缓冲区和 kernel 配置](https://github.com/tenstorrent/tt-metal/blob/99979689ea41c31923082cf4682afb25bfbdb6a4/tt_metal/programming_examples/matmul/matmul_single_core/matmul_single_core.cpp)

沿代码手推一个缩小的输入。A 和 B 各含一个 32 × 32 的 bfloat16 块（每个数以 16 位浮点格式表示），A 为单位阵，B 仅左上角为 7，其余为 0。积 C 应等于 B。图中只跟踪 C 的左上角，并把各个可观察时刻排成一种合法顺序。每次点击推进一组程序动作，步数不代表延迟。

reader 先为 A 调用 `cb_reserve_back`，用 `get_write_ptr` 找到槽，再用 `noc_async_read_tile` 发起读取。它等 `noc_async_read_barrier` 返回，才用 `cb_push_back` 公布 A。reader 对 B 重复这组动作。停在图中“B 已到”时，核内槽里已经有 B 的字节，CB1 的可读块数仍为 0。如果 reader 在这里暂停，compute 的第二个 `cb_wait_front` 会继续等。[reader 源码](https://github.com/tenstorrent/tt-metal/blob/99979689ea41c31923082cf4682afb25bfbdb6a4/tt_metal/programming_examples/matmul/matmul_single_core/kernels/dataflow/reader_single_core_mm.cpp)

![发布 B 后先停下：计算结果 C₀₀ = 7 第一次出现在哪里？再发出写请求，观察 CB16 槽何时可复用。](@asset/tensix-tile-handoff/steps.zh.html?instance=tile)

[关键状态表（独立静态页）](index.html)

| 步骤 | CB0 / CB1 可读数 | 目的寄存器 C₀₀ | CB16 可读数 | DRAM C₀₀ |
| --- | --- | --- | --- | --- |
| 启动 | 0 / 0 | 0 | 0 | — |
| B 已到 | 1 / 0 | 0 | 0 | — |
| 发布 B | 1 / 1 | 0 | 0 | — |
| 乘加 | 0 / 0 | 7 | 0 | — |
| 打包发布 | 0 / 0 | — | 1 | — |
| 写请求在途 | 0 / 0 | — | 1 | 待确认 |
| 写完归还 | 0 / 0 | — | 0 | 7 |

## 两个队首都有块以后

compute 先用 `mm_init` 配置矩阵乘，为一个输出块调用 `tile_regs_acquire` 取得目标寄存器。它对两个输入依次调用 `cb_wait_front`，再以 `matmul_tiles` 驱动解包和矩阵乘加，让目的寄存器累加 A × B。随后它对两个输入各执行一次 `cb_pop_front`，reader 才能复用对应的槽。如果内积方向有多对块，compute 会重复等待、乘加和弹出，把部分和留在同一目的块中。这里的函数名是 Metalium 核程序调用，一次调用可以驱动多条底层指令。[compute 的累加循环](https://github.com/tenstorrent/tt-metal/blob/99979689ea41c31923082cf4682afb25bfbdb6a4/tt_metal/programming_examples/matmul/matmul_single_core/kernels/compute/mm.cpp)

最后一对输入用完后，`tile_regs_commit` 与 `tile_regs_wait` 协调计算与打包。compute 为 CB16 预留槽，用 `pack_tile` 写入结果，再用 `cb_push_back` 发布，随后释放目标寄存器。若 CB16 的两槽都被旧结果占满，预留操作须等 writer 归还空间，新结果即使算完也要留在寄存器里。[打包和发布顺序](https://github.com/tenstorrent/tt-metal/blob/99979689ea41c31923082cf4682afb25bfbdb6a4/tt_metal/programming_examples/matmul/matmul_single_core/kernels/compute/mm.cpp)

## 哪一步允许 writer 归还槽？

writer 等 `cb_wait_front(16, 1)` 返回，从 `get_read_ptr` 得到源地址，用 `noc_async_write_tile` 把块送往 C 的 DRAM 地址。写请求发出时，槽仍归这次传输使用。writer 等 `noc_async_write_barrier` 返回，才执行 `cb_pop_front`。此时本例可在 C 中读到左上角的 7。对照《数据流架构》中的触发规则：这里谁取下一对输入，由 kernel 的循环和等待调用决定；哪一对会在两个队首相遇，由 reader 的块索引顺序决定。[writer 源码](https://github.com/tenstorrent/tt-metal/blob/99979689ea41c31923082cf4682afb25bfbdb6a4/tt_metal/programming_examples/matmul/matmul_single_core/kernels/dataflow/writer_single_core_mm.cpp) · [数据流架构](information_8f7096e24c31)

## 环形缓冲区的容量与反压

一个槽从空闲到被生产者预留，再从已发布到被消费者归还。预留后的写指针定位 L1 中接收字节的空间；可读数只统计已发布且尚未弹出的块。读数据与发布进度分别由 NoC 屏障和队列指令控制。主机配置的页大小和槽数给这套协议划定了存储边界。[TT-Metalium v0.70.0 单核矩阵乘](https://docs.tenstorrent.com/tt-metal/v0.70.0/tt-metalium/tt_metal/examples/matmul_single_core.html)

### 慢 writer 怎样影响下一次打包

让 compute 连续打包三个结果，先暂停 writer。两槽的 CB16 可接收头两块，第三次预留必须等 writer 归还一个槽。即使 writer 已把首块的地址交给 NoC，这个地址仍可能被读作写回的源。只有确认写入完成并弹出队首后，第三块才能覆盖旧页。增加槽深可以吸收短时速度差，同时占用更多核内 SRAM；持续运行时，平均吞吐仍受最慢环节限制。

### 暂停 writer，观察三块结果

教学调度先尽量发布三块，writer 再处理首块，compute 随即重试。调节容量和 writer 进度，观察队列中的块号。

![暂停 writer，观察三块结果](@asset/tensix-tile-handoff/lab.zh.html?instance=experiment)

| CB16 槽数 | writer 进度 | 已发布总块数 | 当前队列 | 待打包块数 |
| --- | --- | --- | --- | --- |
| 2 | 已发请求 | 2 | [1,2] | 1 |
| 2 | 屏障返回并弹出 | 3 | [2,3] | 0 |
| 1 | 屏障返回并弹出 | 2 | [2] | 1 |
