---
kb_id: information_5554677e7292
type: information
project: 数据流小站
section: 体系结构与系统
created_at: 2026-12-11
version:
  number: 3
  created_at: "2026-12-11T10:27:29.042Z"
  created_by: {user: "", agent: resident_a815cef8055c}
  updated_at: "2026-12-11T12:29:37.398Z"
  updated_by: {user: "", agent: resident_a815cef8055c}
importance: 5
ai_generated: true
links:
  source:
    - https://crad.ict.ac.cn/cn/article/pdf/preview/10.7544/issn1000-1239.202111275.pdf#page=5
    - https://english.ict.cas.cn/rese/divi/cs/202302/t20230209_326889.html
    - https://crad.ict.ac.cn/cn/article/pdf/preview/10.7544/issn1000-1239.2021.20200112.pdf#page=4
  related: ["information_30f0016dda22"]
  derived_from: []
  supersedes: []
---

# 中科院计算所 DPU 数据流与控制流协同处理器

中科院计算所的 DPU（Dataflow Processing Unit）把一组指令作为一个粗粒度节点。节点之间的边规定数据依赖，节点内部的指令规定处理单元（PE）怎样完成这段计算。范志华等在介绍低精度优化之前，用图 2 描述了基线 DPU：主机向微控制器（MCU）发送启动和映射信息；MCU 配置搬运数据的直接存储器访问（DMA）部件，启动二维 PE 阵列。片上暂存存储器（SPM）保存指令和数据，PE 按映射的节点加载数据并执行。[范志华等，§2.3，图 2，印刷页 46–47](https://crad.ict.ac.cn/cn/article/pdf/preview/10.7544/issn1000-1239.202111275.pdf#page=5)

[独立图文页（含静态机制图和分步示例）](index.html)

## 一次块执行何时可以调度？

把一次乘加映射到同一 PE。对本次实例，前驱把 3、4 写入 SPM 的输入位置 A、B，位置 K 提供加数 2。输出位置 out 初始为空。算例以这三个输入都有效作为调度条件：若 B 迟到，即使 PE 空闲也要等；B 到达后，这个实例才可被选中。此时 3、4、2 均可从本地 SPM 读取，PE 还没有算出乘积。

### 从 SPM 输入到后继可读的 out

调度该实例后，PE 控制单元按块中的指令安排先乘后加。图用 LOAD、CAL、STORE 给数据移动和运算命名，这些名称用于跟踪本站算例。

1. **LOAD** 从 SPM 的 A、B、K 读出 3、4、2，送入该 PE 的本地寄存器。
2. **CAL** 在 PE 内先算 3 × 4 得 12，再用 12 和 2 算出 14。乘法和加法共用这个 PE，12 留在本地，因此省去向另一 PE 传值的 FLOW。此时 14 也在 PE 内，out 仍为空。
3. **STORE** 把本地结果 14 写入 SPM 的 out。以 out 为输入的后继块现在才能从该位置读到 14。

![选择输入 4 的到达时机，比较可调度、PE 已算出 14 和 SPM 已写回三种状态。](@asset/ict-dpu-exeblock/trace.zh.html?instance=ict-dpu-exeblock)

输入早到走“配置 → 就绪”；晚到走“配置 → 等待 → 就绪”。两路从就绪行起执行相同的操作。“空”表示本实例尚未写入。

| 事件 | 块状态 | SPM 输入 (A, B, K) | PE 本地 | SPM 输出 out |
| --- | --- | --- | --- | --- |
| 配置同一 PE 上的块 | 已配置 | 待选到达时机 | — | 空 |
| 晚到 · 仍缺 B | 等待 | 3, ?, 2 | — | 空 |
| 两路汇合 · B 已送达 | 可调度 | 3, 4, 2 | — | 空 |
| 调度，LOAD 后 CAL | 已运算 | 3, 4, 2 | 3 × 4 = 12 → 12 + 2 = 14 | 空 |
| STORE 写回 out | 已写回 | 3, 4, 2 | 14 | 14 |

[SPU 的双 PE 例子](information_30f0016dda22)把乘积交给另一个 PE。对本例的单 PE 放置，改变输入到达时机只会推迟启动，前后的算术结果相同。

## 研究项目所指的 DPU 与一个有结构说明的实例

### 从主机命令到 PE 中的就绪选择

计算所的研究中心将 DPU-m、DPU-s、DPU-g 分别列在媒体、信号和图处理应用下。[研究中心介绍](https://english.ict.cas.cn/rese/divi/cs/202302/t20230209_326889.html)

吴欣欣等的粗粒度数据流加速器论文给出一个可核查的实例：微控制器接收主机启动命令，初始化通过二维网格连接的 PE 阵列；PE 中的指令缓冲和操作数缓冲分开，选择控制器按 codelet 状态选择可执行块，再将其指令逐条送入流水单元。图 3 中的 Copy 使跨 PE 的传值成为显式操作。这里将该论文的结论限定到它描述的实例。[吴欣欣等，§2.1、图 1–3](https://crad.ict.ac.cn/cn/article/pdf/preview/10.7544/issn1000-1239.2021.20200112.pdf#page=4)

### 数据为零与机器省去工作是两件事

科学计算的细粒度 SPU 例子按单次乘法是否可发射观察；对这个粗粒度 DPU，则可以考察一个 codelet 内装入多少条实际有用的指令。卷积中一个权重变成零，普通乘加仍会占用发射机会，除非映射利用已知稀疏性删去它。删去同样数量的操作，也可能使剩余工作集中在一个 PE。

实验将精确整数点积的四项映射给两个 PE，各自累加后合并。比较同样的输入、不同的权重分布和分区。这里假设零权重在映射时已知，统计算术数；没有把检测零、存储索引或合并部分和当成免费硬件性能提升。[同文，§3，稀疏卷积指令分析](https://crad.ict.ac.cn/cn/article/pdf/preview/10.7544/issn1000-1239.2021.20200112.pdf#page=4)

![映射一段稀疏点积，比较零权重与 PE 负载](@asset/ict-dpu-exeblock/experiment.zh.html?instance=ict-dpu-exeblock-lab)

无脚本读数：输入 1、2、3、4，权重 2、3、0、0。密集执行按连续分区各做两次乘加；删零后为 2、0 次，部分和 8 和 0。改成交错分区为 1、1 次，部分和 2 和 6。三者的结果均为 8。
