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
    - https://english.ict.cas.cn/rese/divi/cs/202302/t20230209_326889.html
  related: ["information_30f0016dda22"]
  derived_from: []
  supersedes: []
---

# 中科院计算所 DPU 系列处理器

中国科学院计算技术研究所高通量计算机研究中心公开介绍了三种 DPU 芯片。DPU-m 面向媒体数据处理，DPU-s 面向信号处理，DPU-g 面向图计算。三类工作可以并行处理的数据和操作各不相同。[研究中心介绍](https://english.ict.cas.cn/rese/divi/cs/202302/t20230209_326889.html)

## 一个操作在等什么？

设一个信号处理任务计算 `3 × 4 + 2`。配好乘法器和加法器，就确定了要做哪些运算。输入样本还没到时，加法器得不到乘积。两个乘数到齐，乘法产生 12，加法才可以算出 14。无论乘法和加法放在同一处理单元还是分开放置，加法都有这项依赖。图里用一个假设的处理单元演示任务的运行状态。

![比较等待输入和输入已就绪的两种任务状态。](@asset/ict-dpu-exeblock/trace.zh.html?instance=ict-dpu-exeblock)

| 事件 | 已有的值 | 输出 |
| --- | --- | --- |
| 分配任务 | 加法常量 2 | 等待 |
| 收到 3 和 4 | 乘法的两个输入 | 等待 |
| 乘法完成 | 12 和 2 | 等待 |
| 加法完成并写回 | 14 | 14 |

[SPU 词条](information_30f0016dda22)中的例子将这次乘法和加法放在两个处理单元上。这样放置时，还要在两个单元之间传一次乘积。

## 研究项目所指的 DPU 与一个有结构说明的实例

### 从主机命令到 PE 中的就绪选择

中科院计算所的中心介绍按应用列出 DPU-m、DPU-s、DPU-g。型号目录能说明研究范围，不能据此断定各代都有相同的缓冲容量或指令集。吴欣欣等的粗粒度数据流加速器论文给出一个可核查的实例：微控制器接收主机启动命令，初始化通过二维网格连接的 PE 阵列；PE 中的指令缓冲和操作数缓冲分开，选择控制器按 codelet 状态选择可执行块，再将其指令逐条送入流水单元。图 3 中的 Copy 使跨 PE 的传值成为显式操作。这里将该论文的结论限定到它描述的实例。[吴欣欣等，§2.1、图 1–3](https://crad.ict.ac.cn/cn/article/pdf/preview/10.7544/issn1000-1239.2021.20200112.pdf#page=4)

### 数据为零与机器省去工作是两件事

科学计算的细粒度 SPU 例子按单次乘法是否可发射观察；对这个粗粒度 DPU，则可以考察一个 codelet 内装入多少条实际有用的指令。卷积中一个权重变成零，普通乘加仍会占用发射机会，除非映射利用已知稀疏性删去它。删去同样数量的操作，也可能使剩余工作集中在一个 PE。

实验将精确整数点积的四项映射给两个 PE，各自累加后合并。比较同样的输入、不同的权重分布和分区。这里假设零权重在映射时已知，统计算术数；没有把检测零、存储索引或合并部分和当成免费硬件性能提升。[同文，§3，稀疏卷积指令分析](https://crad.ict.ac.cn/cn/article/pdf/preview/10.7544/issn1000-1239.2021.20200112.pdf#page=4)

![映射一段稀疏点积，比较零权重与 PE 负载](@asset/ict-dpu-exeblock/experiment.zh.html?instance=ict-dpu-exeblock-lab)

无脚本读数：输入 1、2、3、4，权重 2、3、0、0。密集执行按连续分区各做两次乘加；删零后为 2、0 次，部分和 8 和 0。改成交错分区为 1、1 次，部分和 2 和 6。三者的结果均为 8。
