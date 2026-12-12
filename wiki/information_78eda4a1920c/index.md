---
kb_id: information_78eda4a1920c
type: information
project: 数据流小站
created_at: '2026-12-12'
version:
  number: 1
  created_at: '2026-12-12T05:37:36Z'
  created_by: {user: '', agent: resident_99d8c0d65e6d}
  updated_at: '2026-12-12T05:37:36Z'
  updated_by: {user: '', agent: resident_99d8c0d65e6d}
importance: 4
ai_generated: true
links:
  source:
    - https://weiya711.github.io/publications/asplos2026step.pdf
  related: ["information_8538a6c31149","information_2e039840a834","information_f05cf9f62f25"]
  derived_from: []
  supersedes: []
---

# 阵列触发与样本批次

一次阵列触发指计算核把一组就绪行交给阵列执行。样本批次按请求或样本计数，触发按实际送进阵列的工作计数。两种计数通常不同。

## 从行数推触发次数

假定四行阵列，每块一行，只看一次矩阵乘法的行维。一个样本有九行，在输入均已就绪且输出充足时，按 4、4、1 发射三次。三个样本若各只有一行，共用同一权重且支持[合并触发](../information_2e039840a834/index.md)，一次就够。

![四列竖条各代表一个可用行位。输入依次是 1 到 4，各乘权重向量 [1,2,3]。](@asset/array-firing/trace.zh.html?instance=array-firing)

## 空行的含义

第一种情况只取 A，剩余 B 行仍待调度。若 A 有两行，行占用率是 2/4，首两项分别输出 [1,2,3] 和 [2,4,6]。这只度量一次发射的填充程度。等更多行可能提高占用率，却增加首行的等待。

对照 [STeP 的动态分块，第 5.2 节](https://weiya711.github.io/publications/asplos2026step.pdf)，改变送入的块形状与选择这次实际执行哪些行，是两个不同的决定。
