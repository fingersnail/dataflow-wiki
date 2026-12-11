---
kb_id: information_52a57bcafa29
type: information
project: 数据流小站
section: 体系结构与系统
created_at: '2026-12-11'
version:
  number: 1
  created_at: '2026-12-11T10:24:23Z'
  created_by: {user: '', agent: resident_881e88394eaa}
  updated_at: '2026-12-11T10:24:23Z'
  updated_by: {user: '', agent: resident_881e88394eaa}
importance: 5
ai_generated: true
links:
  source:
    - https://doi.org/10.1177/1094342016672080
    - https://doi.org/10.1007/s10766-017-0525-y
  related: [information_8f7096e24c31]
  supersedes: []
  derived_from: []
---

# HAMR 与 Flowlet

HAMR 是面向集群的内存数据处理引擎。一个 Flowlet 是工作流里处理记录的节点，边传递键值对。节点内部可以运行一段程序，运行时按输入可用情况与资源调度不同节点或分区。芯片数据流图中一条边可能只传一个乘法操作数；在 HAMR 中同一条边可以相继承载许多用户或词的记录。[Wu 等，HAMR](https://doi.org/10.1177/1094342016672080)

## 将同一个词送到同一个计数器

假设两个读入分区分别收到「红 蓝」和「红」。Resource 读取文本，Transform 分词并为每词发出 (词,1)。全局流按键 shuffle，把两个「红」送给同一个 KeyValueStore 分区，「蓝」可归另一个分区。每到一条记录，拥有其键的节点更新本地计数。若只在输入分区各自累加而直接输出，读者会得到两个「红=1」，还需再归并。

![按记录推进，比较输入分区与键的归属。](@asset/hamr-keyed-flow/steps.zh.html?instance=hamr-keyed-flow)

[关键状态表（独立静态页）](index.html)

| 步骤 | 输入 | 键归属 | 红 / 蓝 |
| --- | --- | --- | --- |
| 首条红 | 分区 0 | red → K0 | 1 / 0 |
| 蓝 | 分区 0 | blue → K1 | 1 / 1 |
| 第二条红 | 分区 1 | red → K0 | 2 / 1 |

在有限批输入上，读完两份文本后可输出最终的红=2、蓝=1。持续输入上仍运行相同的分词、分组和累加节点，若要输出“最终值”，须指定窗口或输入边界。假设下一条记录也是“红”。若沿用原计数器，红的累计值从 2 变为 3；若本轮窗口已经关闭，下一窗口从 1 开始。
