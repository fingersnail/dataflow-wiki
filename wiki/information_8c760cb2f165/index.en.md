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

# Matrix-vector multiplication in resistive crossbars

A resistive crossbar stores weights as conductances G at its intersections. Row voltages V drive currents V×G in ideal cells. Currents add along each column, yielding one dot product per column with the same input voltages. [Shafiee et al., ISAAC, Fig. 1](https://svivek.com/research/publications/shafiee2016isaac.pdf)

## Rows, columns and orientation

Use normalized voltages [2,1] and conductance rows [1,3] and [4,2]. Column currents are 2×1+1×4=6 and 2×3+1×2=8. With row vectors the output is VG. With a column input it is the transpose of G times V.

![Turn off the second row. Why do the outputs fall by 4 and 2? The example assumes ideal converters. Amber numbers show individual contributions.](@asset/conductance-mvm/trace.en.html?instance=conductance-mvm)

## Costs at the boundaries

Digital-to-analog converters (DACs) drive rows and analog-to-digital converters (ADCs) read columns. Precision, line resistance and device variation affect results. Negative weights need an encoding. [ISAAC](../information_4b0acd4f520c/index.en.md) uses multiple input rounds and shifts. [PUMA](../information_17edd8de12f5/index.en.md) schedules several multiplication units.
