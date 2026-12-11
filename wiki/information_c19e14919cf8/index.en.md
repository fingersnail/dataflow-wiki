---
kb_id: information_c19e14919cf8
type: information
project: 数据流小站
section: Architectures and systems
created_at: 2026-12-11
version:
  number: 3
  created_at: "2026-12-11T10:29:04.472Z"
  created_by: {user: "", agent: resident_a815cef8055c}
  updated_at: "2026-12-11T12:31:25.566Z"
  updated_by: {user: "", agent: resident_a815cef8055c}
importance: 5
ai_generated: true
links:
  source:
    - https://ppl.stanford.edu/papers/isca17-raghu-plasticine.pdf
  related: ["information_cc296ca4cbba"]
  derived_from: []
  supersedes: []
---

# Plasticine and Reconfigurable Spatial Architectures

Plasticine is a Stanford reconfigurable spatial accelerator for parallel patterns such as map and reduce. The compiler assigns arithmetic to pattern compute units (PCUs), on-chip storage and access to pattern memory units (PMUs), and routes values between them. For the sum of four integer squares, input batches can enter a pipeline while the reduction carries a partial sum across batches. [Prabhakar et al., ISCA 2017, sections 2–4](https://ppl.stanford.edu/papers/isca17-raghu-plasticine.pdf)

[Illustrated article with static diagrams and step-by-step examples](index.en.html)

## Where does the sum of squares run?

The host prepares input and output addresses, loads a compiled configuration and launches the kernel. On-chip control advances loop counters and transfers. Suppose a PMU stages the off-chip input and can serve an adjacent pair in parallel. The vector network delivers the pair to PCU lanes. A multiply stage squares each lane, and a reduction stage combines values. Two logical lanes keep the trace small. Pipeline fill cycles are omitted.

```text
Host configuration → counters and address generation
DRAM → banked PMU → vector network → PCU square → local sum → accumulator → output
```

![Pass two batches through map and reduction. Track the batch sums and final scalar.](@asset/plasticine-map-reduce/trace.en.html?instance=plasticine-map-reduce)

| Event | PMU supplies | PCU map and local reduction | Running sum |
| --- | --- | --- | --- |
| Configure and stage | [1,2] · [3,4] | x → x² | 0 |
| Send [1,2] first | [1,2] | [1,4] → 5 | 5 |
| Send [3,4] first | [3,4] | [9,16] → 25 | 25 |
| Send the other batch and write back | Complete | 5 + 25 | 30 |

## What keeps the pipeline supplied?

If both addresses hit one bank serving one word per tick, two idle multiply lanes still cannot receive the pair together. Banking and routing must support the selected parallelism. The inter-batch reduction must also sequence updates to its running sum. The 30 here is hand-computed integer arithmetic. The paper evaluates its architecture separately using simulation and specified benchmark workloads. [Original paper, PMU design and evaluation methodology](https://ppl.stanford.edu/papers/isca17-raghu-plasticine.pdf). See [spatial processor design](information_cc296ca4cbba) for a placement-dependent communication budget.

## Vector lanes, address generation and the reduction network

### How does a parallel pattern cross unit boundaries?

Plasticine maps nested parallel patterns onto reconfigurable compute and memory units. PCU arithmetic lanes process a batch in parallel with configured operations and connections across stages. A reduction tree can combine a batch of local values. A PMU supplies address generation, control and a banked on-chip scratchpad. It determines which words can actually be delivered together. Scalar, vector and control signals impose distinct communication demands. Mapping a parallel map operator to enough multipliers still leaves address, port and routing requirements. [Prabhakar et al., Figs. 3–5](https://stanford-ppl.github.io/website/papers/isca17-raghu-plasticine.pdf#page=5)

### Why do contiguous and strided requests occupy different ports?

Give each bank one word read per tick and assign word address a to bank a mod B. For a simultaneous batch, each distinct bank serves one request; others to that bank remain pending. More compute lanes help only when banks and routes supply them. Address a in the experiment holds integer a+1. A batch’s sum of squares becomes visible once all lanes have data. Changing stride also changes the data, so compare service ticks for the same addresses across layouts rather than using the arithmetic result as a performance metric. Modulo mapping and single-ported banks are teaching constraints, not a complete description of the paper’s layouts.

![Vary stride and banking to see how a vector batch is supplied](@asset/plasticine-map-reduce/experiment.en.html?instance=plasticine-map-reduce-lab)

Without scripts: Four lanes at stride 2 request addresses 0,2,4,6, holding 1,3,5,7 for a sum of squares of 84. With two banks all requests hit bank 0 and need four ticks. Four banks give IDs 0,2,0,2 and serve the same data in two ticks.
