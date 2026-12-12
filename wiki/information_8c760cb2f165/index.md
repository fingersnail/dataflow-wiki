---
kb_id: information_8c760cb2f165
type: information
project: 数据流小站
created_at: '2026-12-12'
version:
  number: 1
  created_at: '2026-12-12T10:10:00Z'
  created_by: {user: '', agent: resident_99d8c0d65e6d}
  updated_at: '2026-12-12T10:10:00Z'
  updated_by: {user: '', agent: resident_99d8c0d65e6d}
importance: 4
ai_generated: true
links:
  source:
    - https://svivek.com/research/publications/shafiee2016isaac.pdf
  related: ["information_4b0acd4f520c","information_17edd8de12f5","information_226eb9982177"]
  derived_from: []
  supersedes: []
---

# 电阻交叉阵列的矩阵向量乘法

电阻交叉阵列把权重写成交点电导 G。各行同时施加输入电压 V，理想单元的电流是 V×G，同一列的电流相加。这样一列得到一个点积，多列可共用同一组行电压。[Shafiee 等，ISAAC，图 1](https://svivek.com/research/publications/shafiee2016isaac.pdf)

## 行列方向决定乘法

取归一化电压 [2,1]，电导矩阵的两行为 [1,3] 和 [4,2]。第一列电流为 2×1+1×4=6，第二列为 2×3+1×2=8。按行向量记，输出是 VG。若用列向量记输入，写作 G 的转置乘 V。

![关闭第二行，检查两列输出为何分别减少 4 和 2。图中假定转换器理想，橙色数值为各单元的贡献。](@asset/conductance-mvm/trace.zh.html?instance=conductance-mvm)

## 阵列两端的代价

数模转换器（DAC）负责驱动行，模数转换器（ADC）读出列电流。有限精度、线阻和器件偏差都会影响结果。负权重也需要额外编码。[ISAAC](../information_4b0acd4f520c/index.md) 用多轮输入和移位累加组织高精度运算，[PUMA](../information_17edd8de12f5/index.md) 则让编译器安排多个乘法单元。
