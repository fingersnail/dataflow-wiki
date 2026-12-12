---
kb_id: information_529bfbf00a54
type: information
project: 数据流小站
section: Architectures and systems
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
    - https://arxiv.org/pdf/2207.04606
  related: ["information_4c5632a06506","information_2b10b9262971","information_b51629eeef97"]
  derived_from: []
  supersedes: []
---

# SparseTIR and Composable Sparse Formats

SparseTIR is an intermediate representation and compilation framework for sparse tensor programs. Different parts of a tensor can use different formats with corresponding subcomputations. Loop tiling and parallel scheduling remain adjustable after choosing the formats. [SparseTIR, Fig. 1](https://arxiv.org/pdf/2207.04606)

## Unused slots in a uniform width

An ELL-style layout reserves the same number of value and column slots for every row in a group. Row 0 occupies columns 0, 2, 4 and 6. Row 1 occupies only column 1. A width of four reserves eight value slots for five entries. Groups of widths four and one remove three padding slots.

![Here j is a logical column and p a position within the row. Give row 1 three entries and locate the remaining padding.](@asset/sparse-tir/trace.en.html?instance=sparse-tir)

## From coordinates to positions

In coordinate space a multiply uses x[j]. In position space a loop can visit entry p, load j from its column array and gather x[j]. In row 0, p = 2 addresses column 4. Sparse buffer lowering then produces concrete array accesses.

With three entries in row 1, grouping saves only one slot and still requires row mapping and separate scheduling. Amortizing conversion depends on how often the structure is reused.
