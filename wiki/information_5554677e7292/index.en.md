---
kb_id: information_5554677e7292
type: information
project: 数据流小站
section: Architectures and systems
created_at: 2026-12-11
version:
  number: 3
  created_at: "2026-12-11T10:27:29.042Z"
  created_by: {user: "", agent: resident_a815cef8055c}
  updated_at: "2026-12-11T12:29:37.398Z"
  updated_by: {user: "", agent: resident_a815cef8055c}
importance: 5
ai_generated: true
links:
  source:
    - https://crad.ict.ac.cn/cn/article/pdf/preview/10.7544/issn1000-1239.202111275.pdf#page=5
    - https://english.ict.cas.cn/rese/divi/cs/202302/t20230209_326889.html
    - https://crad.ict.ac.cn/cn/article/pdf/preview/10.7544/issn1000-1239.2021.20200112.pdf#page=4
  related: ["information_30f0016dda22"]
  derived_from: []
  supersedes: []
---

# Dataflow and execution control in the ICT Dataflow Processing Unit

The Dataflow Processing Unit (DPU) at the Institute of Computing Technology groups instructions into coarse-grained nodes. Edges between nodes express data dependencies. Instructions inside a node tell its processing element (PE) how to perform the computation. Fan and colleagues describe the baseline DPU before introducing their low-precision design. The host sends start and mapping information to a microcontroller (MCU), which configures direct memory access (DMA) transfers and starts a two-dimensional PE array. On-chip scratchpad memory (SPM) holds instructions and data. Each PE loads data and executes its mapped node. [Fan et al., §2.3, Fig. 2, pp. 46–47](https://crad.ict.ac.cn/cn/article/pdf/preview/10.7544/issn1000-1239.202111275.pdf#page=5)

[Illustrated article with static diagrams and step-by-step examples](index.en.html)

## When can a block instance be dispatched?

Map one multiply followed by one add to the same PE. For this instance the predecessors write 3 and 4 to SPM input locations A and B, while location K supplies the addend 2. Output location out starts empty. The teaching scheduler makes the block eligible when all three inputs are valid. A late B keeps the instance waiting even if the PE is idle. Once B arrives, 3, 4 and 2 are available in local SPM and the instance can be selected. There is no product yet.

### From SPM inputs to a result the successor can read

Once the instance is dispatched, the PE control unit follows the block’s instruction sequence, issuing the multiply before the dependent add. LOAD, CAL and STORE label the data movements and arithmetic in this example.

1. **LOAD** reads 3, 4 and 2 from SPM locations A, B and K into the assigned PE’s local registers.
2. **CAL** multiplies 3 by 4 to get 12, then adds 2 to get 14. Both operations occupy the same PE, so 12 stays local and no cross-PE transfer (FLOW) is needed. At this point 14 is also local and out is still empty.
3. **STORE** writes the local 14 into SPM location out. A successor block that consumes out can now read 14 there.

![Choose when 4 arrives. Compare eligibility, a local 14 on the PE, and a 14 visible in SPM.](@asset/ict-dpu-exeblock/trace.en.html?instance=ict-dpu-exeblock)

Early arrival takes the configured → ready route. Late arrival takes configured → waiting → ready. Both paths continue from the ready row. An empty output has not been written by this instance.

| Event | Block state | SPM inputs (A, B, K) | Local to PE | SPM output out |
| --- | --- | --- | --- | --- |
| Configure the block on one PE | Configured | Choose arrival order | — | Empty |
| Late · B is pending | Waiting | 3, ?, 2 | — | Empty |
| Ready directly if early, after B arrives if late | Eligible | 3, 4, 2 | — | Empty |
| Dispatch, LOAD, then CAL | Computed | 3, 4, 2 | 3 × 4 = 12 → 12 + 2 = 14 | Empty |
| STORE writes out | Stored | 3, 4, 2 | 14 | 14 |

The [two-PE SPU example](information_30f0016dda22) sends the product to a different PE. With the single-PE placement here, delaying an input postpones dispatch while preserving the arithmetic result.

## The DPU family and one documented implementation

### From a host command to ready selection inside a PE

ICT’s research center lists DPU-m for media, DPU-s for signal processing and DPU-g for graph computing. [Research center overview](https://english.ict.cas.cn/rese/divi/cs/202302/t20230209_326889.html)

Wu and colleagues document one coarse-grained dataflow accelerator. A microcontroller accepts the host start command and initializes a PE array connected by a two-dimensional mesh. Inside a PE, instruction and operand buffers are separate. A controller consults codelet state to select an eligible block and feeds its instructions to a pipelined execution unit. The Copy instruction in Figure 3 explicitly communicates across PEs. These details apply to the instance described by the authors. [Wu et al., §2.1 and Figs. 1–3](https://crad.ict.ac.cn/cn/article/pdf/preview/10.7544/issn1000-1239.2021.20200112.pdf#page=4)

### A zero value does not automatically eliminate work

The fine-grained scientific SPU example examines when a single multiply can issue. On this coarse-grained DPU one can ask how many useful instructions occupy a codelet. A zero convolution weight can still consume a multiply-add issue unless the mapping exploits known sparsity to remove it. Eliminating equally many operations may leave the remaining work concentrated on one PE.

The experiment partitions a four-term integer dot product across two PEs and combines their partial sums. Compare coefficient layouts and partitions on the same inputs. Zero coefficients are assumed known during mapping. The count covers arithmetic; zero detection, indexes and combining partial sums have their own costs. [Same paper, §3, sparse convolution instruction analysis](https://crad.ict.ac.cn/cn/article/pdf/preview/10.7544/issn1000-1239.2021.20200112.pdf#page=4)

![Map a sparse dot product and compare zero weights and PE loads](@asset/ict-dpu-exeblock/experiment.en.html?instance=ict-dpu-exeblock-lab)

Without scripts: Inputs 1,2,3,4 and weights 2,3,0,0 give two MACs per PE with a dense contiguous partition. Omitting zeros gives counts 2,0 and sums 8,0. An alternating partition gives counts 1,1 and sums 2,6. All produce 8.
