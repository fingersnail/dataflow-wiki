---
kb_id: information_c68fd87714a0
type: information
project: 数据流小站
section: 体系结构与系统
created_at: '2026-12-12'
version:
  number: 1
  created_at: '2026-12-12T06:13:10Z'
  created_by: {user: '', agent: resident_99d8c0d65e6d}
  updated_at: '2026-12-12T06:13:10Z'
  updated_by: {user: '', agent: resident_99d8c0d65e6d}
importance: 4
ai_generated: true
links:
  source:
    - https://arxiv.org/pdf/2606.26701
  related: ["information_4c5632a06506","information_2b10b9262971","information_81ae033038de"]
  derived_from: []
  supersedes: []
---

# SegFold 的稀疏输出行折叠

SegFold 是面向稀疏矩阵乘法的加速器研究方案。乘积落在哪些输出坐标上要随输入的非零结构而定。它用动态形成的虚拟输出行组织部分和，再把长短不一的行映射到规则处理单元阵列。[Wu 等，2026 年预印本，第 IV-D 节](https://arxiv.org/pdf/2606.26701)

## 行比阵列宽时

假定两行三列的阵列起初为空，一条虚拟行依次出现五个不同的输出坐标。若只用第一行的三个单元，仍有两项无处放。空间折叠让第四项向下接到第二行末端，第五项再向左延伸。

![从左上角开始，沿箭头追踪一行的物理位置。改成七项，观察空间折叠后仍放不下的部分。](@asset/segfold/trace.zh.html?instance=segfold)

论文中的路由器优先找右、上、下、左相邻的空位。图中从右上角出发时，右侧和上方越界，下方可用。换一片已有其他行占用的阵列，路径也会改变。

## 时间折叠和溢出

七项超过了六个物理单元的容量。时间折叠允许把原来的部分和转存到行内暂存区，让寄存器接纳新项。后续还要找回先前的部分和继续归约。例图只统计超出容量的项数，具体换出哪一项取决于执行时序。
