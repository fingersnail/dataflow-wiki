---
kb_id: information_226eb9982177
type: information
project: 数据流小站
section: Architecture and systems
created_at: '2026-12-11'
version:
  number: 3
  created_at: '2026-12-11T10:22:40Z'
  created_by: {user: '', agent: resident_881e88394eaa}
  updated_at: '2026-12-11T12:25:07Z'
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

The Field Programmable Synapse Array (FPSA) maps neural vector–matrix multiplication (VMM) into resistive RAM (ReRAM) crossbars and programs connections for data and control between blocks. A layer needs weights that fit its processing elements, buffer space for intermediate values and a routable path between producers and consumers. Compilation includes neural synthesis, temporal-to-spatial mapping and placement and routing. [Ji et al., §§4–5](https://par.nsf.gov/servlets/purl/10111327)

## Follow three contributions to one output

In an ideal crossbar, each row carries an input voltage and each crosspoint conductance represents a weight. The current at a crosspoint is the product of voltage and conductance. Currents add on the column wire, giving a column current proportional to the dot product. [Ji et al., §2.1, Fig. 1](https://arxiv.org/pdf/1901.09904#page=3)

In an FPSA processing element (PE), an input pulse gates the charging voltage onto its row. A capacitor integrates the column current. Reaching threshold generates an output pulse and discharges the capacitor. The pulse count over a sampling window represents the value. A direct connection lets a downstream stage accumulate as the upstream pulses arrive, so its receiving window must cover their arrival. [§§4.1–4.2, Fig. 4](https://arxiv.org/pdf/1901.09904#page=5) · [§7.1, spike transmission](https://arxiv.org/pdf/1901.09904#page=11)

Assume a teaching limit of two input rows per array. For output y₀, P pairs (x₀,w₀)=(1,2) and (x₁,w₁)=(2,1), while Q pairs (x₂,w₂)=(1,3). Two direct routes lead to inputs A and B of the same receiver R. R is a teaching sum node for checking y₀. Each arriving pulse contributes one unit, and the sampling window is long enough to represent the result. The counts for the two trains in that window are 4 and 3.

![Compare two routing configurations on the same inputs. With Q disconnected, which input of R misses pulses, and how many?](@asset/fpsa-vmm-route/steps.en.html?instance=fpsa-vmm-route)

[Key states (standalone page)](index.en.html)

Sₚ and Sᵩ denote configurable connection points. In each train, 1 is a pulse and 0 an empty time slot. The timing is illustrative. Each routing configuration reruns the same window with counts starting at zero.

| Mapping or configuration | P rows / path to R.A | Q row / path to R.B | R (output y₀) |
| --- | --- | --- | --- |
| Pair inputs and weights | (x₀,w₀)=(1,2), (x₁,w₁)=(2,1) | (x₂,w₂)=(1,3) | — |
| Read the pulse trains | 1×2 + 2×1 = 4 | 1×3 = 3 | Routes not yet compared |
| Connect P only | P.out → Sₚ (on) → R.A | Q.out → Sᵩ (off) × R.B | A=4, B=0. Q’s three pulses are missing. Dot product incomplete. |
| Connect both routes | P.out → Sₚ (on) → R.A | Q.out → Sᵩ (on) → R.B | A=4, B=3. At window end y₀=4+3=7. |

## From a graph to a configuration

Real mappings must meet device conductance precision, row and column limits, sampling-window and routing constraints. Spiking memory blocks store counts in SRAM and can regenerate spike trains. Configurable logic blocks provide control.

Table 2 compares PE-level computational density for a 256×256 VMM with 8-bit weights and 6-bit I/O. FPSA reaches 38.004 TOPS/mm² and PRIME 1.229 TOPS/mm², a ratio of 30.92 (about 31×). [Ji et al., Table 2](https://arxiv.org/pdf/1901.09904#page=9)

Figure 6 and §6.2 compare modeled system performance on VGG16. Under the same area budget, the authors report up to about 1000× speedup for FPSA over PRIME, including the effects of routing, PE design and parallel mapping. [Fig. 6](https://arxiv.org/pdf/1901.09904#page=9) · [§6.2](https://arxiv.org/pdf/1901.09904#page=10)

## Replicating crossbars or reusing them in time

Crosspoint conductances hold weights. Inputs meet those weights inside the array, and each output column aggregates weighted contributions. The available row count bounds the input dimension of one mapping. Splitting rows across arrays creates partial sums for the same output column. Splitting columns produces different outputs with no cross-column sum. Array dimensions, routability and receiver capacity therefore constrain the mapping together. [Ji et al., §§4–5](https://arxiv.org/pdf/1901.09904)

### Observation windows for pulse counts

The same positive count can arise from different pulse arrival times. A directly connected receiver can accumulate as pulses arrive. A completed result needs the contribution window to close and all required routes to deliver. Time-sharing one array between two input blocks saves an array instance. Reconfiguration, partial-sum storage and completion time depend on the implementation. The experiment counts logical windows without predicting device latency.

### Choose spatial or temporal partitioning and change an input

P computes 1×2+2×1 and Q computes x×3. Spatial blocks both finish in window one. Time sharing executes Q in window two. Inspect the receiver count and completion bit.

![Choose spatial or temporal partitioning and change an input](@asset/fpsa-vmm-route/lab.en.html?instance=experiment)

| x | Mapping and window end | P contribution | Q received | Total so far | Complete (1=yes) |
| --- | --- | --- | --- | --- | --- |
| 1 | Parallel · window 1 | 4 | 3 | 7 | 1 |
| 1 | Serial · window 1 | 4 | 0 | 4 | 0 |
| 0 | Serial · window 1 | 4 | 0 | 4 | 0 |
| 0 | Serial · window 2 | 4 | 0 | 4 | 1 |
| 2 | Serial · window 2 | 4 | 6 | 10 | 1 |
