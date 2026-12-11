---
kb_id: information_226eb9982177
type: information
project: 数据流小站
section: Architecture and systems
created_at: '2026-12-11'
version:
  number: 1
  created_at: '2026-12-11T10:22:40Z'
  created_by: {user: '', agent: resident_881e88394eaa}
  updated_at: '2026-12-11T10:22:40Z'
  updated_by: {user: '', agent: resident_881e88394eaa}
importance: 5
ai_generated: true
links:
  source:
    - https://arxiv.org/abs/1901.09904
    - https://par.nsf.gov/servlets/purl/10111327
  related: [information_8f7096e24c31]
  supersedes: []
  derived_from: []
---

# The Field Programmable Synapse Array

The Field Programmable Synapse Array (FPSA) maps neural vector-matrix multiplication into resistive RAM (ReRAM) crossbars and programs connections for data and control between blocks. A layer needs weights that fit its processing elements, buffer space for intermediate values and a routable path between producers and consumers. Compilation includes neural synthesis, temporal-to-spatial mapping and placement and routing. [Ji et al., §§4–5](https://par.nsf.gov/servlets/purl/10111327)

## Follow three contributions to one output

An ideal crossbar drives inputs on rows, represents weights with conductances and sums currents along each column. For nonnegative input [1,2,1] and weight column [2,1,3], the logical dot product is 7. Suppose a teaching array has just two usable input rows. P computes 1×2+2×1=4 and Q computes 1×3=3. Wires must bring both to a reduction before the nonlinearity. FPSA encodes numerical values through spike counts over a sampling window to reduce peripheral overhead. A logical integer need not correspond to a single voltage amplitude. Gao and Dennis illustrate ideal column summation in *Dataflow Model of Computation*, §6.3.4, Fig. 6.31. [PE and spike coding](https://par.nsf.gov/servlets/purl/10111327)

![Map the dot product and follow the routes required by its two partial sums.](@asset/fpsa-vmm-route/steps.en.html?instance=fpsa-vmm-route)

[Key states (standalone page)](index.en.html)

| Step | P | Q | Reduction |
| --- | --- | --- | --- |
| Place weights | w₀=2, w₁=1 | w₂=3 | — |
| Sum in arrays | 2+2=4 | 3 | — |
| Route to reduction | 4 → | 3 → | 4+3=7 |

## From a graph to a configuration

Real mappings must meet device conductance precision, row and column limits, sampling-window and routing constraints. Spiking memory blocks store counts in SRAM and can regenerate spike trains. Configurable logic blocks provide control. Relative to PRIME the paper reports 31× computational density and up to about 1000× inference speedup for representative networks under its device, circuit, system and mapping assumptions. These are modeled comparisons. The two-part teaching reduction measures neither silicon performance nor a universal speedup. [Paper abstract and evaluation](https://arxiv.org/abs/1901.09904)
