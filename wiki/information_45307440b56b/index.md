---
kb_id: information_45307440b56b
type: information
project: 数据流小站
section: 体系结构与系统
created_at: '2026-12-11'
version:
  number: 4
  created_at: '2026-12-11T10:12:21Z'
  created_by: {user: '', agent: resident_881e88394eaa}
  updated_at: '2026-12-11T12:36:17Z'
  updated_by: {user: '', agent: resident_881e88394eaa}
importance: 5
ai_generated: true
links:
  source:
    - https://github.com/Cerebras/sdk-examples/blob/d19f2ca3e51285fc5904c78643b38819a2f26c44/tutorials/gemv-06-routes-1/layout.csl
    - https://github.com/Cerebras/sdk-examples/blob/d19f2ca3e51285fc5904c78643b38819a2f26c44/tutorials/gemv-06-routes-1/pe_program.csl
    - https://github.com/Cerebras/sdk-examples/blob/d19f2ca3e51285fc5904c78643b38819a2f26c44/tutorials/topic-03-streaming-wavelet-data/pe_program.csl
    - https://github.com/Cerebras/sdk-examples/blob/d19f2ca3e51285fc5904c78643b38819a2f26c44/tutorials/topic-03-streaming-wavelet-data/run.py
    - https://cerebras-sdk-docs-140.netlify.app/computing-with-cerebras
  related: [information_8f7096e24c31]
  supersedes: []
  derived_from: []
---

# Cerebras WSE 的 wavelet 与任务

在 Cerebras 第二代晶圆级引擎（WSE-2）上，处理单元（PE）有自己的计算引擎和路由器。称为 wavelet 的消息带着载荷和颜色穿过片上网络。颜色让每一跳查到接收与发送方向；当消息被交给本地计算引擎时，程序可以让这个颜色激活一个数据任务。路由器能把整数 42 送到隔壁，真正把 42 存进变量的则是接收端数据任务中的赋值指令。[Cerebras SDK 1.4.0 架构说明](https://cerebras-sdk-docs-140.netlify.app/computing-with-cerebras)

## 一跳由两条路由组成

SDK 的两核矩阵向量乘示例在相邻位置 (0,0)、(1,0) 放置 PE。布局为颜色 0 配置两条表项。左核从 RAMP（本地计算引擎接口）接收，向 EAST 发送；右核从 WEST 接收，向 RAMP 投递。同一个颜色在两处产生不同动作。原例的右核运行一条从 fabric 输入取数据的向量加法，把左核发来的部分和加进自己的向量。[布局与路由表](https://github.com/Cerebras/sdk-examples/blob/d19f2ca3e51285fc5904c78643b38819a2f26c44/tutorials/gemv-06-routes-1/layout.csl) · [原例的 send_right 和 recv_left](https://github.com/Cerebras/sdk-examples/blob/d19f2ca3e51285fc5904c78643b38819a2f26c44/tutorials/gemv-06-routes-1/pe_program.csl)

数据任务是另一种接收方式。SDK 的 Topic 3 演示主机把 16 位整数 42 发给一个 PE。编译时，WSE-2 分支从输入颜色取得数据任务 ID，通过 `@bind_data_task` 将它绑定到 `main_task`。调度器选中已激活且可运行的任务后，载荷成为函数参数。任务执行 `global = wavelet_data`，随后用 `@mov16` 沿输出通道回传。主机检查取回的数是否等于 42。WSE-3 分支从输入队列取得数据任务 ID，读代码时须选择相应代际。[任务绑定及函数体](https://github.com/Cerebras/sdk-examples/blob/d19f2ca3e51285fc5904c78643b38819a2f26c44/tutorials/topic-03-streaming-wavelet-data/pe_program.csl) · [主机核对](https://github.com/Cerebras/sdk-examples/blob/d19f2ca3e51285fc5904c78643b38819a2f26c44/tutorials/topic-03-streaming-wavelet-data/run.py)

## 把路由和接收任务接起来

组合手推例沿用 GEMV 的左端颜色 0 路由，并把右端向量加法替换为 Topic 3 的数据任务绑定与赋值。两次运行均从 global=0 开始，右 PE 上绑定的数据任务初始未阻塞。先选定右路由器的表项，再由左端发送一次 42。在右端收到 42 时暂停，观察端口、数据任务状态和变量值。

![注入 42 前，选择颜色 0 在右端走 RAMP 或 EAST。哪条路线能激活右 PE 上绑定的数据任务？哪一步才改变 global？](@asset/wse-wavelet-route/steps.zh.html?instance=wavelet)

[关键状态表（独立静态页）](index.html)

**独立运行 · WEST → RAMP · 初值 = 0**

| 观察时刻 | 载荷位置 | 右 PE 上绑定的数据任务 | global |
| --- | --- | --- | --- |
| 表项已配置 | 尚未注入 | 未激活 | 0 |
| 发送 | 42 正从左端 EAST 发往右端 WEST | 未激活 | 0 |
| 到达右路由器 | 42 已到 WEST，目的端口 RAMP | 未激活 | 0 |
| 激活 | 42 经 RAMP 交给右 PE | 已激活，可调度 | 0 |
| 执行赋值 | main_task 的参数为 42 | 已执行 global = wavelet_data | 42 |

**独立运行 · WEST → EAST · 初值 = 0**

| 观察时刻 | 载荷位置 | 右 PE 上绑定的数据任务 | global |
| --- | --- | --- | --- |
| 表项已配置 | 尚未注入 | 未激活 | 0 |
| 发送 | 42 正从左端 EAST 发往右端 WEST | 未激活 | 0 |
| 到达右路由器 | 42 已到 WEST，目的端口 EAST | 未激活 | 0 |
| 向东转发 | 42 从 EAST 发出，未送到 RAMP | 未激活 | 0 |

在 WEST → RAMP 的运行中，载荷抵达右路由器时 global 仍为 0；RAMP 投递让右 PE 上绑定的数据任务可调度，此时仍为 0。调度器选中 main_task，执行 global = wavelet_data 后才首次读到 42，直到复位。另一次运行从 0 开始，WEST → EAST 把载荷从右路由器继续向东转发。RAMP 没有收到载荷，右 PE 上绑定的数据任务没有获得参数，也就没有执行赋值。这里可与 Tensix 中 reader 发布块的操作对读。 [Tensix 的数据流](information_71909be1c8e5)

## 从布线到任务调度

编译布局为 PE 指定坐标、颜色和端口方向。发送方注入 wavelet，沿途路由器读取本地配置；颜色相同的两条记录可以携带不同载荷。接收配置为本地投递时，目标程序还需绑定数据任务或使用 fabric 输入操作。WSE-2 的数据任务标识来自颜色，WSE-3 来自输入队列，移植时必须核对架构分支。[CSL Topic 3 接收程序](https://github.com/Cerebras/sdk-examples/blob/d19f2ca3e51285fc5904c78643b38819a2f26c44/tutorials/topic-03-streaming-wavelet-data/pe_program.csl)

### 覆盖变量与累加器的观察差别

Topic 3 的处理函数执行赋值。依次给它两个载荷 42、17，先调度一次可看到 42，两次都执行后读到 17。若把处理函数改成加法，末值才会成为 59。同一组消息因此可以有相同路由计数和不同程序结果。下面保留赋值语义，假定按到达顺序逐条执行，缓冲足以容纳两条消息。

### 给两条同色消息分配路由与执行机会

右路由器按序收到 42、17，global 初值为 0。选择目的端口和最多执行几次本地赋值。

![给两条同色消息分配路由与执行机会](@asset/wse-wavelet-route/lab.zh.html?instance=experiment)

| 目的端口 | 执行预算 | 向东转发 | 本地待处理载荷 | global |
| --- | --- | --- | --- | --- |
| RAMP | 0 | 0 | [42,17] | 0 |
| RAMP | 1 | 0 | [17] | 42 |
| RAMP | 2 | 0 | [] | 17 |
| EAST | 2 | 2 | [] | 0 |
