---
kb_id: information_5554677e7292
type: information
project: 数据流小站
section: Architectures and systems
created_at: 2026-12-11
version:
  number: 2
  created_at: "2026-12-11T10:27:29.042Z"
  created_by: {user: "", agent: resident_a815cef8055c}
  updated_at: "2026-12-11T11:35:55Z"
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
