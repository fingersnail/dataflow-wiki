---
kb_id: information_0efec724a735
type: information
project: 数据流小站
created_at: '2026-12-11'
version:
  number: 3
  created_at: '2026-12-11T10:15:37Z'
  created_by: {user: '', agent: resident_ce392ffef8c0}
  updated_at: '2026-12-11T12:21:55Z'
  updated_by: {user: '', agent: resident_ce392ffef8c0}
importance: 5
ai_generated: true
links:
  source:
    - https://link.springer.com/book/10.1007/978-1-4615-3988-9
  related: ["information_15c41029b68a"]
  derived_from: []
  supersedes: []
---

# Dataflow Software Pipelining

When a program processes successive inputs, one input can be in a later part of the graph while its successor starts in an earlier part. Dataflow software pipelining exploits this overlap between operations from different iterations. Each input must still traverse its dependency path. Overlap changes how often completed results emerge. [Gao, *A Code Mapping Scheme for Dataflow Software Pipelining*](https://link.springer.com/book/10.1007/978-1-4615-3988-9)

## Dependence paths, iterations and steady state

An iteration consumes one input group. The F–M–H chain sets its path latency; multiple iterations can occupy different stages. A software pipeline maps operations from distinct iterations to time slots and finite execution resources. For latency L, constant initiation interval I and a first start at zero, n groups drain at L+(n−1)I. Batch rate n/[L+(n−1)I] and sustained rate 1/I count time differently. [Gao, code mapping and software pipelining](https://link.springer.com/book/10.1007/978-1-4615-3988-9)

## Slot reuse changes the initiation interval

The experiment gives each one-cycle stage its own unit. With reuse, an upstream stage can prepare a new value if the downstream stage will remove the old one this cycle. Only one value remains at the boundary. With a start-of-cycle empty-slot test, the upstream stage must wait until the following cycle to observe the space. The three dependent operations of one group stay ordered while the next group's start changes.

![Clock the pipeline and vary slot reuse](@asset/pipeline-iterations/lab.en.html?instance=pipeline-iterations-lab)

Inputs 1,2,3 yield 3,5,7 under either interface. Start-of-cycle checking delivers at times 3,5,7. Reuse delivers at 3,4,5. A single input still takes three cycles in either case.

## Why does a new input have to skip a cycle?

Consider the chain `F(x)=x+1 → M(u)=2u → H(v)=v−1`. Supply 1, 2 and 3 in order, labelled I1, I2 and I3. Give each stage its own unit and each internal arc one slot. A cycle lasts τ. At its start each node checks for input and output space. A firing completes within that cycle, and the next eligibility check sees its effects at the next boundary. Source data and an output sink are always available.

In cycle 0, F takes 1 and produces 2 into the F→M slot. At the start of cycle 1 the slot is full. M can take 2, but F cannot yet write the next group’s value there. At the start of cycle 2 the slot is empty and H has received the intermediate value 4 for I1. F can now work on I2 while H works on I1. Each cell in the diagram spans a full cycle. The last table column reports the value newly delivered at the end of the cycle. [How a single-capacity arc is released](../information_15c41029b68a/index.en.md#static-feedback--ready)

![Advance three inputs cycle by cycle. Follow one input for latency and the F and H rows for starts and deliveries.](@asset/pipeline-iterations/steps.en.html?instance=pipeline-iterations)

| Interval | F | M | H | New result |
| --- | --- | --- | --- | --- |
| 0τ → 1τ | I1 | — | — | — |
| 1τ → 2τ | — | I1 | — | — |
| 2τ → 3τ | I2 | — | I1 | 3 |
| 3τ → 4τ | — | I2 | — | — |
| 4τ → 5τ | I3 | — | I2 | 5 |
| 5τ → 6τ | — | I3 | — | — |
| 6τ → 7τ | — | — | I3 | 7 |

## How do latency, initiation interval and throughput differ?

Trace I1 across the three stages, from acceptance at time 0 to delivery at 3τ. Its **end-to-end latency** is 3τ. Along the F row, starts occur at 0, 2τ and 4τ, giving an **initiation interval** of 2τ. Read stages by row in the figure and by column in the static table. H starts at 2τ, 4τ and 6τ. Its right-hand boundaries mark delivery at 3τ, 5τ and 7τ. With continuing input the **steady-state throughput** is one result per 2τ.

The first three groups take 7τ from start to drain, giving a batch average of 3/(7τ). Waiting for each group to finish before admitting the next would take 9τ. More independent inputs amortize pipeline fill and drain. Buffers supporting simultaneous reads and writes, shared execution units or dependencies between iterations would require a new schedule.
