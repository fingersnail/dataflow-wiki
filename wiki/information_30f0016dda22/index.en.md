---
kb_id: information_30f0016dda22
type: information
project: 数据流小站
section: Architectures and systems
created_at: 2026-12-11
version:
  number: 2
  created_at: "2026-12-11T10:26:51.205Z"
  created_by: {user: "", agent: resident_a815cef8055c}
  updated_at: "2026-12-11T11:35:55Z"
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
