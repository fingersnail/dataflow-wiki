---
kb_id: information_226eb9982177
type: information
project: 数据流小站
section: Architecture and systems
created_at: '2026-12-11'
version:
  number: 4
  created_at: '2026-12-11T10:22:40Z'
  created_by: {user: '', agent: resident_881e88394eaa}
  updated_at: '2026-12-11T17:56:36Z'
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

A neural network layer specifies which weighted inputs feed each output. Its producer and consumer may run together or in different windows. The Field Programmable Synapse Array (FPSA) lets the configuration choose both where weights reside and how pulses travel between blocks. Once configured, a pulse follows the selected wires during execution. [Ji et al., §4.1 and Fig. 3](https://arxiv.org/pdf/1901.09904#page=5)

## From crosspoint conductance to a downstream port

A processing element (PE) stores weights as conductances in a resistive RAM crossbar and produces rectified column outputs for a vector–matrix multiplication (VMM). A spiking memory block (SMB) counts incoming pulses, stores the count in static RAM and can regenerate a train for a later window. Configurable logic blocks (CLBs) generate control signals that schedule PE execution and SMB reads and writes. Switches select a physical route between ports. The first figure follows the direct route from P to port A of the teaching receiver R. [Ji et al., §§4.1–4.4](https://arxiv.org/pdf/1901.09904#page=6)

Split the three input rows for one output across P and Q. In count units P contributes 1×2+2×1=4 and Q contributes 1×3=3. Both partial dot products are nonnegative, so rectifying either one preserves its value. If both trains arrive within the receiving window, R can add their counts and obtain 7. Opening Q’s switch leaves only P’s four pulses at R.

Change only Q’s signed contribution to −3. Combining before rectification gives ReLU(4−3)=1, where ReLU(z)=max(z,0). Applying each PE’s output rule first gives ReLU(4)+ReLU(−3)=4+0=4 at R. The missing −3 has already become a zero count at Q’s output. Reconnecting the wire cannot recover its sign. [Ji et al., §4.2, Eq. (6)](https://arxiv.org/pdf/1901.09904#page=6)

![When the Q switch is open, trace the three pulses that cannot reach R.B.](@asset/fpsa-vmm-route/crossbar-to-switch.en.svg)

## Follow three contributions to one output

In an ideal crossbar, each row carries an input voltage and each crosspoint conductance represents a weight. The current at a crosspoint is the product of voltage and conductance. Currents add on the column wire, giving a column current proportional to the dot product. [Ji et al., §2.1, Fig. 1](https://arxiv.org/pdf/1901.09904#page=3)

In an FPSA processing element (PE), an input pulse gates the charging voltage onto its row. A capacitor integrates the column current. Reaching threshold generates an output pulse and discharges the capacitor. The pulse count over a sampling window represents the value. A direct connection lets a downstream stage accumulate as the upstream pulses arrive, so its receiving window must cover their arrival. [§§4.1–4.2, Fig. 4](https://arxiv.org/pdf/1901.09904#page=6) · [§7.1, spike transmission](https://arxiv.org/pdf/1901.09904#page=11)

The 256×512 physical crossbar uses two adjacent columns per logical signed column, giving 256×256 logical weights. Positive conductances encode the positive and negative weight components in separate columns. Their spike counts are Y⁺ and Y⁻. Equation (6) gives the PE output count as max(Y⁺−Y⁻,0). This subtraction followed by rectification explains why summing PE outputs cannot in general reconstruct a signed sum across row partitions. [Eq. (6)](https://arxiv.org/pdf/1901.09904#page=6) [§6, array dimensions](https://arxiv.org/pdf/1901.09904#page=9)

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

### Reconfiguring the same 4+3 computation

For these nonnegative contributions the mapping needs two input rows on P and one on Q. Both routes must meet the receiving window. If the switches cannot connect both nets at the chosen sites, try different block sites and route again. A buffer serves a different purpose: it counts a train now and regenerates the same count when a consumer starts later. A pulse lost at an open switch never enters that buffer.

## From a graph to a configuration

Neural synthesis turns network operators into a graph of core-ops sized for the hardware. The mapper groups core-ops that use identical weights, allocates at least one PE per group, then assigns spare copies to groups that need more iterations. Scheduling sets start and end times, inserts buffers and generates control signals. The resulting netlist names PEs, SMBs, CLBs and their connections. Placement selects physical sites and routing selects wire segments and switches, yielding the configuration that carries a PE output to its consumer. [Ji et al., Fig. 5 and §5.2](https://arxiv.org/pdf/1901.09904#page=8)

## Replicating crossbars or reusing them in time

Splitting by output column gives distinct outputs. Splitting by input row produces partial dot products for the same output. A mapping that allows negative partial sums must preserve their signed information through the merge and rectify the combined result. A single nonnegative count per already rectified partition cannot do that in general. The two schedules below cover only the nonnegative example.

### Observation windows for pulse counts

A receiver can accumulate while pulses arrive. It can declare completion only after all scheduled producers finish and all required pulses arrive. The experiment compares simultaneous P and Q with a teaching schedule that runs the differently weighted P and Q in successive windows. The window count abstracts away weight-loading time. The published mapper groups and reuses identical weights as described above.

### Choose spatial or temporal partitioning and change an input

P computes 1×2+2×1 and Q computes x×3. Spatial blocks both finish in window one. Time sharing executes Q in window two. Inspect the receiver count and completion bit.

Q’s three pulses encounter its switch in slots 2, 4 and 6. With the switch open, R.B counts zero. The four at R.A represent only P. In the time-partitioned experiment, hold four across the window boundary and regenerate those four pulses in the second window. Once Q has run and that window closes, even a zero count from Q is final.

![At x=0, when can R mark four complete? Compare Q still pending with Q finished after emitting zero pulses.](@asset/fpsa-vmm-route/lab.en.html?instance=experiment)

| x | Mapping and window end | P contribution | Q received | Total so far | Complete (1=yes) |
| --- | --- | --- | --- | --- | --- |
| 1 | Parallel · window 1 | 4 | 3 | 7 | 1 |
| 1 | Serial · window 1 | 4 | 0 | 4 | 0 |
| 0 | Serial · window 1 | 4 | 0 | 4 | 0 |
| 0 | Serial · window 2 | 4 | 0 | 4 | 1 |
| 2 | Serial · window 2 | 4 | 6 | 10 | 1 |

## PE density and system-level performance

Table 2 compares PE-level computational density for a 256×256 VMM with 8-bit weights and 6-bit I/O. FPSA reaches 38.004 TOPS/mm² and PRIME 1.229 TOPS/mm², a ratio of 30.92 (about 31×). [Ji et al., Table 2](https://arxiv.org/pdf/1901.09904#page=9)

Figure 6 and §6.2 compare modeled system performance on VGG16. Under the same area budget, the authors report up to about 1000× speedup for FPSA over PRIME, including the effects of routing, PE design and parallel mapping. [Fig. 6](https://arxiv.org/pdf/1901.09904#page=9) · [§6.2](https://arxiv.org/pdf/1901.09904#page=10)
