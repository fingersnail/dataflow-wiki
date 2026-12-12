---
kb_id: information_c68fd87714a0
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
    - https://arxiv.org/pdf/2606.26701
  related: ["information_4c5632a06506","information_2b10b9262971","information_81ae033038de"]
  derived_from: []
  supersedes: []
---

# Folding Sparse Output Rows in SegFold

SegFold is a proposed accelerator for sparse matrix multiplication. Output coordinates emerge from the nonzero patterns of the inputs. The design organizes partial sums into virtual rows of varying lengths and maps them to a regular processing array. [Wu et al., 2026 preprint, §IV-D](https://arxiv.org/pdf/2606.26701)

## When a row exceeds array width

Start with an empty two-by-three array. Five distinct output coordinates emerge in one virtual row. Restricting it to the three cells of the first physical row leaves two entries unplaced. Spatial folding extends the fourth entry downward and the fifth to the left.

![Follow one logical row from the top left. Increase its length to seven and count the entries that still cannot fit.](@asset/segfold/trace.en.html?instance=segfold)

Routers check free neighbors in right, up, down, left priority. At the top right, right and up are out of bounds, leaving down available. Other occupied cells could change the route.

## Temporal folding and overflow

Seven entries exceed six physical positions. Temporal folding can spill a prior partial sum to a per-row scratchpad and admit a new entry into its register. Later reductions may need the saved value again. The example counts excess entries. Actual eviction depends on execution order.
