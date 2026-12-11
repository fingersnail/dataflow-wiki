---
kb_id: information_5554677e7292
type: information
project: 数据流小站
section: Architectures and systems
created_at: 2026-12-11
version:
  number: 1
  created_at: "2026-12-11T10:27:29.042Z"
  created_by: {user: "", agent: resident_a815cef8055c}
  updated_at: "2026-12-11T10:27:29.042Z"
  updated_by: {user: "", agent: resident_a815cef8055c}
importance: 5
ai_generated: true
links:
  source:
    - https://ict.cas.cn/sourcedb/cn/jssrck/201310/t20131028_3963829.html
  related: ["information_30f0016dda22"]
  derived_from: []
  supersedes: []
---

# The ICT Dataflow Processing Unit (DPU)

The Dataflow Processing Unit (DPU) of the High-Throughput Computer Research Center at the Chinese Academy of Sciences’ Institute of Computing Technology targets high-throughput computing. It organizes tasks into execution blocks (ExeBlocks), combining dependencies among blocks with local control. A PE holds instructions, operands, static block configuration and dynamic execution state. DPU here designates this specific research processor, described by Gao and Dennis in *Dataflow Model of Computation*, §4.4, pp. 226–233.

## Put the multiply and add in one block

The example for [the team’s SPU](information_30f0016dda22) placed the multiply and add on separate PEs and transmitted 12 on a forward path. Here take the same inputs and place both operations in one DPU execution block, holding the intermediate in the PE. Configuration storage supplies mapping information. An iteration controller distributes instructions and local constants. Instruction RAM, operand RAM and the PE block controller support distinct task contexts for the same block.

```text
MCU / scheduler → execution block → PE control → LOAD → CAL → STORE
                                                 base   12,14    ↓
Other PEs ←→ on-chip network ←→ FLOW                            SPM
```

![Vary input arrival and distinguish configuration, block activation and writeback.](@asset/ict-dpu-exeblock/trace.en.html?instance=ict-dpu-exeblock)

| Event | Block control state | PE operands or result | SPM output |
| --- | --- | --- | --- |
| Configure block and base | Configured | — | — |
| Input dependency pending | Waiting | — | — |
| Inputs already staged | Eligible | 3,4,2 | — |
| Dispatch and compute | Running | 3×4=12 → 12+2=14 | — |
| Finish the store | Complete | 14 | 14 |

## Which boundaries does the value cross?

The block information buffer holds descriptions fixed after configuration. A status buffer tracks task and subtask identifiers and changing counters. LOAD, CAL, FLOW and STORE are locally scheduled functional stages. Several can serve different work concurrently. The arrows follow only this example’s dependences. This placement reduces inter-PE traffic while concentrating more arithmetic on one PE. On a larger graph, local storage and contention on the different networks also matter. The microarchitecture follows the primer’s Figs. 4.15–4.17 and reference [209] (Xu Tan, 2019). The team’s [publication record](https://ict.cas.cn/sourcedb/cn/jssrck/201310/t20131028_3963829.html) identifies related work. The full dissertation was unavailable for independent verification of implementation scale.
