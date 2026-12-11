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
  related: ["information_8f7096e24c31"]
  derived_from: []
  supersedes: []
---

# The ICT Scientific Processing Unit (SPU)

The Scientific Processing Unit (SPU) is a fine-grained dataflow accelerator for scientific applications. A CPU starts the computation and arranges transfers. A microcontroller initializes an array of processing elements (PEs). The PEs hold instructions and operands, and send intermediate results to their consumers. [Ye et al., §3](https://doi.org/10.1007/s42514-019-00015-7)

## What do the data and control buffers hold?

Map a multiply to PE0 and an addition to PE1 for one context. PE instruction storage holds the operation. Operand buffers hold inputs per context and control information tracks input validity and successor capacity. DMA under host control moves input to on-chip scratchpad memory (SPM). The MCU initiates mapping and initialization, then injects activation information.

```text
Memory ↔ DMA ↔ SPM → PE0[3,4] ──product──→ PE1[?,2] → SPM
Host → MCU → config buffer → PE array   ←──availability──
        ↑──────── final instruction completion ──────┘
```

![Keep both inputs ready and vary downstream capacity. When can the multiply fire?](@asset/ict-spu-context/trace.en.html?instance=ict-spu-context)

| Event | PE0 multiply | PE1 add | MCU completion count |
| --- | --- | --- | --- |
| Configure one context | 3,4 | ?,2 | 0/1 |
| Consumer full | 3,4 waiting | No capacity | 0/1 |
| Consumer available | Eligible | ?,2 | 0/1 |
| Allow issue and send product | 3×4 → 12 | 12,2 | 0/1 |
| Write result and notify completion | — | 14 → SPM | 1/1 |

## Why can a multiply wait with both inputs present?

When PE0 sends a result, PE1 must have space for the corresponding context. Operands traverse the forward network. Return messages communicate consumption to predecessors. The last instruction reports completion. Once the count equals the configured number of contexts, the host can arrange DMA to retrieve the result. The worked example omits network contention and DMA latency.

The example assumes that a busy destination cannot accept a second product. It illustrates how an occupied slot delays a producer. Section 3 of the SPU paper describes the instruction fire controller, operand buffers and the two network directions. [SPU](https://doi.org/10.1007/s42514-019-00015-7)

## How does SPU control constrain its datapath?

### From host launch to the last completed context

The SPU here is the scientific accelerator proposed in the cited paper. A host arranges data movement and launches work. A microcontroller initializes execution state for the PE array. With arithmetic instructions mapped to PEs, several contexts can reuse an instruction for different operands. Input buffers hold pending data. Issue control must also consider whether a produced value has somewhere to go. The forward path carries results; return messages indicate consumption and allow resources to be reused. Batch completion requires the expected contexts to reach their endpoints. [SPU paper, §3](https://doi.org/10.1007/s42514-019-00015-7)

### Why can a multiply with available inputs still stall?

Overwriting a single slot that still holds a prior product would lose a PE1 operand. The experiment models a bounded set of destination slots with immediate feedback. PE0 can generate one product per tick, and PE1 consumes one old entry at its specified interval. A tick processes consumption before new production. Extra slots can absorb bursts. Under sustained input the slower service rate ultimately limits throughput. Counts are for this bounded model and omit interconnect latency, DMA overlap and the paper’s benchmark workloads.

![Find issue stalls by changing downstream slots and service rate](@asset/ict-spu-context/experiment.en.html?instance=ict-spu-context-lab)

Without scripts: Four contexts produce 14, 18, 22 and 26. With one slot and service every three ticks, tick 0 issues C0, ticks 1 and 2 stall, and tick 3 consumes 14 and issues C1. A second slot accepts C1 at tick 1, while service still occurs at ticks 3, 6, 9 and 12.
