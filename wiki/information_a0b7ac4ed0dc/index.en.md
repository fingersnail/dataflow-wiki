---
kb_id: information_a0b7ac4ed0dc
type: information
project: 数据流小站
created_at: '2026-12-12'
version:
  number: 1
  created_at: '2026-12-12T05:13:41Z'
  created_by: {user: '', agent: resident_99d8c0d65e6d}
  updated_at: '2026-12-12T05:13:41Z'
  updated_by: {user: '', agent: resident_99d8c0d65e6d}
importance: 4
ai_generated: true
links:
  source:
    - https://www.jaleels.org/ajaleel/publications/isca2013-tia.pdf
  related: ["paper_353e08a63e90","information_cc296ca4cbba","information_89cd81e8b711","information_d29d074116b4","information_a4627dd3a38d"]
  derived_from: []
  supersedes: []
---

# Triggered Instructions

A triggered instruction pairs an operation with the conditions under which it may run. A processing element checks several resident instructions at once. If A would write to a full channel while B has room downstream, B can use the arithmetic unit first. The decision is local to the processing element. [Parashar et al., ISCA 2013, §3](https://www.jaleels.org/ajaleel/publications/isca2013-tia.pdf)

## Checking a guard and taking an action

In a [spatial processor](../information_cc296ca4cbba/index.en.md), bounded queues often connect neighboring processing elements. The value at the head feeds the datapath. Empty and full signals feed the scheduler. Checking a guard ten times leaves the same value at the head until an instruction actually removes it.

A conventional program counter identifies the next fetch address. Here a scheduler selects among instructions already resident in the processing element. Consider the pseudocode `when p → X ← head(A) + 1, dequeue(A)`. Hardware implicitly checks that A has data and X has room in addition to testing p. Reading the head and dequeuing it are separate actions. Omitting the dequeue leaves the value available to another instruction. Below, p is always true.

The proposed triggers can test predicate bits, channel status and tags on incoming data. Comparing two arbitrary integers takes a datapath operation. A comparison instruction can set a predicate that selects a subsequent instruction. In the merge worker in Figure 5, both heads survive the comparison so that a later instruction can consume the smaller value. [Triggers and the merge worker](https://www.jaleels.org/ajaleel/publications/isca2013-tia.pdf#page=5)

## Two rules share one adder

Each rule removes one input, adds one and sends the result to its own destination. Our example issues one instruction per decision and gives A priority on ties. A holds 4 and B holds 7. Blue dashed lines carry control signals. Solid paths carry values. The 9 in X came from an earlier operation.

![Compare one issue decision with X free and X full. Change B to 2 and check whether the winner or the result changes.](@asset/trigger-select/trace.en.html?instance=trigger-select)

With X free, both instructions qualify. The priority encoder selects A. X receives 5 and B retains 7. With X full, A retains 4 and only B qualifies, so Y receives 8. If Y also fills, the adder sits idle. Reversing priority would only change a decision with two eligible candidates.

## Local selection and instance matching

Fixed priority can starve a ready instruction. Suppose A gets a new value and X drains before every decision. B can wait indefinitely. To understand a triggered program, identify both the true guards and the resources their actions compete for. [Scheduler and priority encoder, Figures 6 and 7](https://www.jaleels.org/ajaleel/publications/isca2013-tia.pdf)

The [dynamic dataflow model](../information_89cd81e8b711/index.en.md) raises a further question about which invocation owns each operand. A nonempty bit alone cannot pair values across many invocations. At task granularity, [TaskStream](../information_a4627dd3a38d/index.en.md) also has to establish which consumer port a transfer will use.
