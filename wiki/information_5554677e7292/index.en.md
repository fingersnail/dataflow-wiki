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
    - https://english.ict.cas.cn/rese/divi/cs/202302/t20230209_326889.html
  related: ["information_30f0016dda22"]
  derived_from: []
  supersedes: []
---

# The ICT DPU processor family

The High-throughput Computer Research Center of the Institute of Computing Technology lists three DPU chips. DPU-m targets media processing, DPU-s signal processing, and DPU-g graph processing. These workloads expose different opportunities to run several operations at once. [Research center overview](https://english.ict.cas.cn/rese/divi/cs/202302/t20230209_326889.html)

## Which operation is waiting?

Imagine a signal-processing task computing `3 × 4 + 2`. Giving the task its multiplication and addition operations determines what to compute. Until the input samples arrive, the task has no product to pass to the adder. With both factors ready it produces 12, and the adder can produce 14. This dependency holds whether the two operations share a processing element or occupy separate ones. The diagram illustrates a task on a hypothetical processing element.

![Compare a task waiting for its inputs with one ready to run.](@asset/ict-dpu-exeblock/trace.en.html?instance=ict-dpu-exeblock)

| Event | Available values | Output |
| --- | --- | --- |
| Allocate the task | Addition constant 2 | Pending |
| Receive 3 and 4 | Both multiplication inputs | Pending |
| Multiply | 12 and 2 | Pending |
| Add and write | 14 | 14 |

The [SPU article](information_30f0016dda22) follows the same calculation across two processing elements in a teaching example. Splitting the operators adds a transfer of the intermediate product.

## The DPU family and one documented implementation

### From a host command to ready selection inside a PE

ICT’s research center lists DPU-m, DPU-s and DPU-g by application. A family listing establishes research scope; it does not establish identical buffer capacities or instruction sets across generations. Wu and colleagues document one coarse-grained dataflow accelerator. A microcontroller accepts the host start command and initializes a PE array connected by a two-dimensional mesh. Inside a PE, instruction and operand buffers are separate. A controller consults codelet state to select an eligible block and feeds its instructions to a pipelined execution unit. The Copy instruction in Figure 3 explicitly communicates across PEs. These details apply to the instance described by the authors. [Wu et al., §2.1 and Figs. 1–3](https://crad.ict.ac.cn/cn/article/pdf/preview/10.7544/issn1000-1239.2021.20200112.pdf#page=4)

### A zero value does not automatically eliminate work

The fine-grained scientific SPU example examines when a single multiply can issue. On this coarse-grained DPU one can ask how many useful instructions occupy a codelet. A zero convolution weight can still consume a multiply-add issue unless the mapping exploits known sparsity to remove it. Eliminating equally many operations may leave the remaining work concentrated on one PE.

The experiment partitions a four-term integer dot product across two PEs and combines their partial sums. Compare coefficient layouts and partitions on the same inputs. Zero coefficients are assumed known during mapping. The count covers arithmetic; zero detection, indexes and combining partial sums have their own costs. [Same paper, §3, sparse convolution instruction analysis](https://crad.ict.ac.cn/cn/article/pdf/preview/10.7544/issn1000-1239.2021.20200112.pdf#page=4)

![Map a sparse dot product and compare zero weights and PE loads](@asset/ict-dpu-exeblock/experiment.en.html?instance=ict-dpu-exeblock-lab)

Without scripts: Inputs 1,2,3,4 and weights 2,3,0,0 give two MACs per PE with a dense contiguous partition. Omitting zeros gives counts 2,0 and sums 8,0. An alternating partition gives counts 1,1 and sums 2,6. All produce 8.
