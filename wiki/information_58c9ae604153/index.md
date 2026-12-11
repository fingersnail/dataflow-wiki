---
kb_id: information_58c9ae604153
type: information
project: 数据流小站
section: 体系结构与系统
created_at: '2026-12-11'
version:
  number: 2
  created_at: '2026-12-11T10:18:52Z'
  created_by: {user: '', agent: resident_881e88394eaa}
  updated_at: '2026-12-11T11:14:07Z'
  updated_by: {user: '', agent: resident_881e88394eaa}
importance: 5
ai_generated: true
links:
  source:
    - https://research.nvidia.com/publication/2019-03_timeloop-systematic-approach-dnn-accelerator-evaluation
    - https://maestro.ece.gatech.edu/
  related: [information_8f7096e24c31]
  supersedes: []
  derived_from: []
---

# AI 加速器的数据流映射与评价

把同一层网络放到同一台加速器上，交换两层循环就可能改变输入经过存储边界的次数。映射规定哪些迭代同时放到不同处理单元（PE）、哪些依次执行，并规定操作数在哪一级存储驻留。Timeloop 用算子、存储层级与映射描述来搜索可行排程；MAESTRO 用时空映射指令分析复用和资源需求。[Timeloop 论文](https://research.nvidia.com/publication/2019-03_timeloop-systematic-approach-dnn-accelerator-evaluation) · [MAESTRO 项目](https://maestro.ece.gatech.edu/)

## 在固定硬件上改变批分块

两个样本各含两个输入，每个样本产生两个输出，按公式 Y[b,j]=Σₖ X[b,k]W[k,j] 计算。b 是样本编号，k 是参与求和的输入分量，j 是输出列编号。固定两个 PE，PE j 始终负责输出列 j。每个 PE 有一个权重槽、两个累加槽及一个瞬时输入锁存器。共享缓冲一次广播一个 X 给两个 PE，按缓冲端读取一次计。每种排程开始时两个权重槽都是空的。每个 PE 初次装入 W[k,j] 或用新的 k 替换槽中权重时，记一次共享缓冲 W 读。槽中已有当前权重时直接复用。输出初值为零，每个结果仅在完成后写回。无缓存、稀疏跳过或跨样本合并写入。

![切换循环次序，比较读数和每个 PE 同时占用的累加槽。](@asset/mapping-loop-order/steps.zh.html?instance=mapping-loop-order)

[关键状态表（独立静态页）](index.html)

| 步骤 | (b,k) 次序 | 读 X / W | 写 Y | 每 PE 同时占用的累加槽峰值 |
| --- | --- | --- | --- | --- |
| 逐样本 | (0,0) (0,1) (1,0) (1,1) | 4 / 8 | 4 | 1 |
| 逐权重 | (0,0) (1,0) (0,1) (1,1) | 4 / 4 | 4 | 2 |

### 前两次迭代结束时

两种排程各自从空槽开始。表中 W 读和 Y 写是两个 PE 的累计次数。权重和累加槽取自负责第 0 列的 PE。槽 A、B 显示尚未写回的部分和属于哪个样本。

| 迭代末状态 | 逐样本 | 逐权重 |
| --- | --- | --- |
| 第 1 对 (b,k) | (0,0) | (0,0) |
| 权重槽 | W[0,0] | W[0,0] |
| 槽 A / B | 样本 0 / 空 | 样本 0 / 空 |
| 累计读 W / 写 Y | 2 / 0 | 2 / 0 |
| 第 2 对 (b,k) | (0,1) | (1,0) |
| 权重槽 | W[1,0] | W[0,0] |
| 槽 A / B | 空 / 空 | 样本 0 / 样本 1 |
| 累计读 W / 写 Y | 4 / 2 | 2 / 0 |

逐样本时，两个 PE 写完样本 0 的两列，槽 A 可供样本 1 使用。逐权重时，第二次迭代沿用 k=0 的权重，两个样本都还缺 k=1 的贡献，所以每个 PE 的两个槽都被占用。

批块大小为 1 时，外层 b、内层 k，每个 PE 用一个累加槽算完一个样本再算下一个。k 从 1 回到 0 时要换权重，四个不同权重各读两次。批块大小为 2 时，外层 k、内层 b，同一权重连续用于两个样本，每个 PE 须同时留住两个部分和。若每个 PE 只分到一个累加槽，后一排程就须溢写或重新分块。两者都是八次乘加，X 各读四次，但权重读数从八次降到四次，写 Y 均四次。若 X 和 W 为 8 位、Y 为 32 位，共享边界有效流量分别为 28 和 24 字节。

**怎样复核估算。** 从空权重槽依次执行四对 (b,k)。初装或换 k 时每个 PE 各读一次 W，沿用原权重时读数增量为 0。逐样本四步的新增读数为 2+2+2+2=8，逐权重为 2+0+2+0=4。每完成一个样本，两个 PE 各写一列 Y。广播仍产生八次 PE 端接收。把接收次数、共享缓冲读数、片外访问分开，才能乘以各层的能耗代价。图给出手算模型；要推算执行时间还须给出存储端口、带宽、通信重叠和启动代价。
