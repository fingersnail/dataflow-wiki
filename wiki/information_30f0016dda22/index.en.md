---
kb_id: information_30f0016dda22
type: information
project: 数据流小站
section: Architectures and systems
created_at: 2026-12-11
version:
  number: 3
  created_at: "2026-12-11T10:26:51.205Z"
  created_by: {user: "", agent: resident_a815cef8055c}
  updated_at: "2026-12-11T12:28:54.383Z"
  updated_by: {user: "", agent: resident_a815cef8055c}
importance: 5
ai_generated: true
links:
  source:
    - https://doi.org/10.1007/s42514-019-00015-7
    - https://link.springer.com/article/10.1007/s42514-019-00015-7/figures/2
    - https://link.springer.com/article/10.1007/s42514-019-00015-7/figures/3
    - https://www.academia.edu/98365918/Applying_CNN_on_a_scientific_application_accelerator_based_on_dataflow_architecture
  related: ["information_8f7096e24c31"]
  derived_from: []
  supersedes: []
---

# The ICT Scientific Processing Unit (SPU)

The Scientific Processing Unit (SPU) from the Institute of Computing Technology maps a scientific kernel’s dataflow graph onto processing elements (PEs). A context is one execution of that graph on a particular set of inputs. A multiply and an add can stay mapped to their PEs across successive independent inputs. [Ye et al., abstract](https://doi.org/10.1007/s42514-019-00015-7) and [§3.2, Fig. 3, p. 181](https://link.springer.com/article/10.1007/s42514-019-00015-7/figures/3).

[Illustrated article with static diagrams and step-by-step examples](index.en.html)

## Where do data and instructions go at launch?

The host CPU configures a direct memory access (DMA) controller to transfer blocks between off-chip memory and on-chip scratchpad memory (SPM). The data buffer (Dbuf) holds inputs and results. The configuration buffer (Cbuf) holds instructions and initial local register values for the PEs. On a start request from the CPU, the microcontroller (MicC) distributes the Cbuf contents to their assigned PEs over the on-chip network. [Ye et al., §3.1, Fig. 2, pp. 180–181](https://link.springer.com/article/10.1007/s42514-019-00015-7/figures/2) · [Article text](https://www.academia.edu/98365918/Applying_CNN_on_a_scientific_application_accelerator_based_on_dataflow_architecture)

The example launches one context C to compute 3 × 4 + 2. Its input data are 3 and 4. The constant 2 is an initial register value on PE1. The two paths identify where the multiply operands and the add instruction come from.

1. **Inputs and result.** Memory → DMA → Dbuf. PE0 receives 3 and 4. Its product 12 goes directly to PE1. PE1 adds 2 and writes 14 to the output location in Dbuf. DMA can then copy the result back to memory.
2. **Instructions and initial values.** Memory → DMA → Cbuf. MicC loads the multiply into PE0’s instruction buffer and sends the add instruction and the initial register value 2 to PE1.

## Where does PE0 decide whether to issue the multiply?

At run time, PE0’s operand buffer holds 3 and 4 for C. The PE’s fire controller checks the operands for the mapped instruction. A ready instruction goes through decode to an execution unit. The forward network carries operands and the backward network carries control signals. [§§3.1–3.2, pp. 180–181 and Figs. 2–3](https://www.academia.edu/98365918/Applying_CNN_on_a_scientific_application_accelerator_based_on_dataflow_architecture)

To isolate backpressure, the example gives PE1 one receive slot for an incoming product. Reserve it and then release it, or leave it open from the start. PE0 is eligible to issue once both operands are valid and the slot is open. Releasing the reservation only grants permission. PE1 still holds (?, 2) for C, where the question mark denotes its missing product. The completed/expected count covers only C in this task.

![Start with the receiver full or open and follow permission, delivery of 12 and writeback of 14.](@asset/ict-spu-context/trace.en.html?instance=ict-spu-context)

| Event | PE0 multiply | PE1 add · receive slot | Dbuf output | Done/expected |
| --- | --- | --- | --- | --- |
| Configure C | 3, 4 present | ?, 2 · choose | — | 0/1 |
| Reserve the receive slot | 3, 4 · waiting | ?, 2 · full | — | 0/1 |
| Release the slot, or start with it open | 3, 4 · eligible | ?, 2 · open | — | 0/1 |
| Issue and deliver the product | 3 × 4 → 12 | 12, 2 · received | — | 0/1 |
| Write the sum and notify MicC | — | 12 + 2 → 14 | 14 | 1/1 |

## When does MicC signal completion to the host?

MicC collects context termination messages and notifies the CPU when all expected contexts have finished. The final frame groups C’s last two actions: PE1 writes 14 to Dbuf, then completion is reported to MicC, taking the count from 0/1 to 1/1. Delivering 12 completes only the intermediate transfer. [§3.1, pp. 180–181, MicC and DMA paragraphs](https://www.academia.edu/98365918/Applying_CNN_on_a_scientific_application_accelerator_based_on_dataflow_architecture)

## Sharing receive slots across contexts

Overwriting a single slot that still holds a prior product would lose a PE1 operand. The experiment models a bounded set of destination slots with immediate feedback. PE0 can generate one product per tick, and PE1 consumes one old entry at its specified interval. A tick processes consumption before new production. Extra slots can absorb bursts. Under sustained input the slower service rate ultimately limits throughput. Counts are for this bounded model and omit interconnect latency, DMA overlap and the paper’s benchmark workloads.

![Find issue stalls by changing downstream slots and service rate](@asset/ict-spu-context/experiment.en.html?instance=ict-spu-context-lab)

Without scripts: Four contexts produce 14, 18, 22 and 26. With one slot and service every three ticks, tick 0 issues C0, ticks 1 and 2 stall, and tick 3 consumes 14 and issues C1. A second slot accepts C1 at tick 1, while service still occurs at ticks 3, 6, 9 and 12.
